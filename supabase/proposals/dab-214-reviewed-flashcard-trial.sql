-- Approval candidate. This is outside the automatically applied migration directory.
begin;

create schema zin_flashcard_trial;
revoke all on schema zin_flashcard_trial from public, anon, authenticated, service_role;
grant usage on schema zin_flashcard_trial to authenticated;

create table zin_flashcard_trial.enrollment (
  singleton boolean primary key default true check (singleton),
  owner_id uuid not null unique references auth.users (id),
  starts_at timestamptz,
  disabled_at timestamptz
);

create table zin_flashcard_trial.approvals (
  owner_id uuid not null references zin_flashcard_trial.enrollment (owner_id),
  slot smallint not null check (slot between 1 and 18),
  card_id bigint not null check (card_id > 0),
  pair_digest text not null check (pair_digest ~ '^[0-9a-f]{64}$'),
  rubric_digest text not null check (rubric_digest ~ '^[0-9a-f]{64}$'),
  model text not null check (btrim(model) <> ''),
  reviewed_at timestamptz not null,
  withdrawn_at timestamptz,
  primary key (owner_id, card_id),
  unique (owner_id, slot)
);

alter table zin_flashcard_trial.enrollment enable row level security;
alter table zin_flashcard_trial.approvals enable row level security;
revoke all on all tables in schema zin_flashcard_trial from public, anon, authenticated, service_role;

-- Each field is UTF-8 hex with a colon delimiter. A dash represents SQL NULL.
-- Keep the wire identity equal to fingerprintFlashcardExample in the client.
create function zin_flashcard_trial.pair_digest(
  card_id bigint, dutch text, english text, word_type text, dutch_sentence text, english_sentence text
) returns text
language sql immutable security invoker set search_path = ''
as $$
  select encode(sha256(convert_to(array_to_string(array[
    encode(convert_to(card_id::text, 'UTF8'), 'hex'),
    encode(convert_to(dutch, 'UTF8'), 'hex'),
    encode(convert_to(english, 'UTF8'), 'hex'),
    encode(convert_to(word_type, 'UTF8'), 'hex'),
    encode(convert_to(dutch_sentence, 'UTF8'), 'hex'),
    encode(convert_to(english_sentence, 'UTF8'), 'hex')
  ], ':', '-'), 'UTF8')), 'hex');
$$;
revoke all on function zin_flashcard_trial.pair_digest(bigint,text,text,text,text,text) from public, anon, authenticated, service_role;

create function zin_flashcard_trial.snapshot() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'expires_at', e.starts_at + interval '336 hours',
    'approvals', coalesce((
      select jsonb_agg(jsonb_build_object(
        'card_id', a.card_id::text,
        'digest', case when a.withdrawn_at is null and c.id is not null
          and a.pair_digest = zin_flashcard_trial.pair_digest(c.id,c.dutch,c.english,c.partofword,c.dutch_sentence,c.english_sentence)
          then a.pair_digest end
      ) order by a.slot)
      from zin_flashcard_trial.approvals a
      left join public.cards c on c.id = a.card_id
      where a.owner_id = e.owner_id
    ), '[]'::jsonb)
  )
  from zin_flashcard_trial.enrollment e
  where e.owner_id = (select auth.uid()) and e.disabled_at is null
    and e.starts_at <= now() and now() < e.starts_at + interval '336 hours';
$$;
revoke all on function zin_flashcard_trial.snapshot() from public, anon, authenticated, service_role;
grant execute on function zin_flashcard_trial.snapshot() to authenticated;

create function public.zin_flashcard_example_trial_snapshot() returns jsonb
language sql stable security invoker set search_path = ''
as $$ select zin_flashcard_trial.snapshot(); $$;
revoke all on function public.zin_flashcard_example_trial_snapshot() from public, anon, authenticated, service_role;
grant execute on function public.zin_flashcard_example_trial_snapshot() to authenticated;

commit;

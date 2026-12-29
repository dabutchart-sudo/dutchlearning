-- Deploy only to the dedicated private pilot. No production references.
create schema zin_sentence_trial_preview;
revoke all on schema zin_sentence_trial_preview from public, anon, authenticated, service_role;

create table zin_sentence_trial_preview.members (
  user_id uuid primary key,
  rubric_digest text not null check (rubric_digest ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null
);
alter table zin_sentence_trial_preview.members enable row level security;
revoke all on table zin_sentence_trial_preview.members from public, anon, authenticated, service_role;

create function zin_sentence_trial_preview.approved_snapshot() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  approved_rubric text;
begin
  select m.rubric_digest into approved_rubric
  from zin_sentence_trial_preview.members m
  where m.user_id = auth.uid() and m.expires_at > now();

  if not found then
    raise exception 'This account is not enabled for the real-card preview.' using errcode = '42501';
  end if;

  return (
    with approved as (
      select c.id as card_id, c.dutch, c.english, c.partofword, s.id as sentence_id,
        r.revision, r.nl, r.en
      from zin_sentence_trial.review_decisions d
      join zin_sentence_trial.revisions r on (r.sentence_id, r.revision) = (d.sentence_id, d.revision)
      join zin_sentence_trial.sentences s on s.id = r.sentence_id
      join zin_sentence_trial.cards c on c.id = s.card_id
      where d.rubric_digest = approved_rubric and d.status = 'approved' and d.model_status = 'approved'
    )
    select jsonb_build_object(
      'cards', coalesce(jsonb_agg(jsonb_build_object(
        'id', card_id, 'dutch', dutch, 'english', english, 'partofword', partofword
      ) order by card_id), '[]'::jsonb),
      'pairs', coalesce(jsonb_agg(jsonb_build_object(
        'id', sentence_id, 'cardId', card_id, 'revision', revision, 'nl', nl, 'en', en,
        'difficulty', 1, 'approval', 'approved'
      ) order by card_id), '[]'::jsonb)
    )
    from approved
  );
end;
$$;
revoke all on function zin_sentence_trial_preview.approved_snapshot() from public, anon, authenticated, service_role;
grant usage on schema zin_sentence_trial_preview to authenticated;
grant execute on function zin_sentence_trial_preview.approved_snapshot() to authenticated;

create function public.zin_sentence_trial_approved_snapshot() returns jsonb
language sql stable security invoker set search_path = ''
as $$ select zin_sentence_trial_preview.approved_snapshot(); $$;
revoke all on function public.zin_sentence_trial_approved_snapshot() from public, anon, authenticated, service_role;
grant execute on function public.zin_sentence_trial_approved_snapshot() to authenticated;

-- Apply only to an independent, empty pilot project.
-- No production tables, foreign keys, auth settings or provider functions.
create schema zin_sentence_pilot;
revoke all on schema zin_sentence_pilot from public, anon, authenticated;

create table zin_sentence_pilot.members (
  user_id uuid primary key
);
create table zin_sentence_pilot.cards (
  id text primary key check (id ~ '^fixture-[0-9]+$'),
  dutch text not null,
  english text not null,
  partofword text not null
);
create table zin_sentence_pilot.sentences (
  id text primary key,
  card_id text not null references zin_sentence_pilot.cards(id),
  current_revision integer not null default 1 check (current_revision > 0)
);
create table zin_sentence_pilot.revisions (
  sentence_id text not null references zin_sentence_pilot.sentences(id),
  revision integer not null check (revision > 0),
  nl text not null check (char_length(nl) between 1 and 500),
  en text not null check (char_length(en) between 1 and 500),
  difficulty integer not null default 1 check (difficulty > 0),
  context text,
  construction text,
  approval text not null default 'pending' check (approval in ('pending','approved','uncertain','rejected')),
  source text not null check (source in ('fixture','edit')),
  created_at timestamptz not null default now(),
  primary key (sentence_id, revision)
);
alter table zin_sentence_pilot.sentences
  add foreign key (id, current_revision) references zin_sentence_pilot.revisions(sentence_id, revision)
  deferrable initially deferred;

create table zin_sentence_pilot.exposures (
  user_id uuid not null,
  presentation_id uuid not null,
  sentence_id text not null,
  revision integer not null,
  shown_at timestamptz not null,
  primary key (user_id, presentation_id),
  foreign key (sentence_id, revision) references zin_sentence_pilot.revisions(sentence_id, revision)
);

alter table zin_sentence_pilot.members enable row level security;
alter table zin_sentence_pilot.cards enable row level security;
alter table zin_sentence_pilot.sentences enable row level security;
alter table zin_sentence_pilot.revisions enable row level security;
alter table zin_sentence_pilot.exposures enable row level security;
revoke all on all tables in schema zin_sentence_pilot from public, anon, authenticated;

create function zin_sentence_pilot.require_member() returns uuid
language plpgsql stable security invoker set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
  if actor is null or not exists
    (select 1 from zin_sentence_pilot.members as m where m.user_id = actor) then
    raise exception 'This account is not enabled for the synthetic sentence pilot.' using errcode = '42501';
  end if;
  return actor;
end;
$$;
revoke all on function zin_sentence_pilot.require_member() from public, anon, authenticated;

create function zin_sentence_pilot.canonical_sentence(value text) returns text
language sql immutable strict set search_path = ''
as $$
  select btrim(regexp_replace(regexp_replace(lower(btrim(normalize(value, NFC))),
    '[.!?]+$', ''), '[[:space:]]+', ' ', 'g'));
$$;
revoke all on function zin_sentence_pilot.canonical_sentence(text) from public, anon, authenticated;

-- These fixed, schema-qualified RPCs are the only Data API surface.
create function public.zin_sentence_pilot_snapshot() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  actor uuid := zin_sentence_pilot.require_member();
begin
  return jsonb_build_object(
    'cards', coalesce((select jsonb_agg(to_jsonb(c) order by c.id) from zin_sentence_pilot.cards c), '[]'::jsonb),
    'pairs', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', s.id, 'cardId', s.card_id, 'revision', r.revision, 'nl', r.nl, 'en', r.en,
        'difficulty', r.difficulty, 'context', r.context, 'construction', r.construction,
        'approval', r.approval, 'source', r.source
      ) order by s.id)
      from zin_sentence_pilot.sentences s join zin_sentence_pilot.revisions r
        on (r.sentence_id, r.revision) = (s.id, s.current_revision)
    ), '[]'::jsonb),
    'exposures', coalesce((
      select jsonb_agg(jsonb_build_object(
        'presentationId', e.presentation_id, 'sentenceId', e.sentence_id, 'cardId', s.card_id,
        'revision', e.revision, 'shownAt', e.shown_at,
        'nl', r.nl, 'en', r.en, 'context', r.context, 'construction', r.construction
      ) order by e.shown_at, e.presentation_id)
      from zin_sentence_pilot.exposures e join zin_sentence_pilot.revisions r
        on (r.sentence_id, r.revision) = (e.sentence_id, e.revision)
      join zin_sentence_pilot.sentences s on s.id = e.sentence_id
      where e.user_id = actor
    ), '[]'::jsonb)
  );
end;
$$;

create function public.zin_sentence_pilot_edit(p_sentence_id text, p_revision integer, p_nl text, p_en text)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  current_pair zin_sentence_pilot.revisions%rowtype;
  active_revision integer;
  target_card text;
begin
  perform zin_sentence_pilot.require_member();
  if p_nl is null or char_length(btrim(p_nl)) not between 1 and 500
     or p_en is null or char_length(btrim(p_en)) not between 1 and 500 then
    raise exception 'Enter both sentences, up to 500 characters each.' using errcode = '22023';
  end if;
  -- Serialize edits to different sentences for the same card so that
  -- two devices cannot create duplicates by editing concurrently.
  select s.card_id into target_card from zin_sentence_pilot.sentences s
    join zin_sentence_pilot.cards c on c.id = s.card_id where s.id = p_sentence_id for update of c;
  select current_revision into active_revision from zin_sentence_pilot.sentences where id = p_sentence_id;
  if not found or p_revision is distinct from active_revision then
    raise exception 'The sentence changed or no longer exists.' using errcode = 'PT409';
  end if;
  select * into strict current_pair from zin_sentence_pilot.revisions
    where sentence_id = p_sentence_id and revision = active_revision;
  if current_pair.nl = btrim(p_nl) and current_pair.en = btrim(p_en) then return active_revision; end if;
  if exists (
    select 1 from zin_sentence_pilot.sentences s join zin_sentence_pilot.revisions r
      on (r.sentence_id, r.revision) = (s.id, s.current_revision)
    where s.card_id = target_card and s.id <> p_sentence_id
      and zin_sentence_pilot.canonical_sentence(r.nl) = zin_sentence_pilot.canonical_sentence(p_nl)
      and zin_sentence_pilot.canonical_sentence(r.en) = zin_sentence_pilot.canonical_sentence(p_en)
  ) then
    raise exception 'This card already has that Dutch-English pair.' using errcode = 'PT409';
  end if;

  insert into zin_sentence_pilot.revisions (sentence_id, revision, nl, en, difficulty, context, construction, source)
    values (p_sentence_id, active_revision + 1, btrim(p_nl), btrim(p_en),
      current_pair.difficulty, current_pair.context, current_pair.construction, 'edit');
  update zin_sentence_pilot.sentences set current_revision = active_revision + 1 where id = p_sentence_id;
  return active_revision + 1;
end;
$$;

create function public.zin_sentence_pilot_expose(
  p_presentation_id uuid, p_sentence_id text, p_revision integer, p_shown_at timestamptz
) returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := zin_sentence_pilot.require_member();
  existing zin_sentence_pilot.exposures%rowtype;
begin
  if not exists (select 1 from zin_sentence_pilot.revisions
    where sentence_id = p_sentence_id and revision = p_revision and approval = 'approved') then
    raise exception 'No approved sentence revision was found.' using errcode = 'PT404';
  end if;
  insert into zin_sentence_pilot.exposures (user_id, presentation_id, sentence_id, revision, shown_at)
    values (actor, p_presentation_id, p_sentence_id, p_revision, least(coalesce(p_shown_at, now()), now()))
    on conflict (user_id, presentation_id) do nothing;
  if found then return true; end if;
  select * into strict existing from zin_sentence_pilot.exposures
    where user_id = actor and presentation_id = p_presentation_id;
  if (existing.sentence_id, existing.revision) <> (p_sentence_id, p_revision) then
    raise exception 'That presentation already belongs to a different sentence.' using errcode = 'PT409';
  end if;
  return false;
end;
$$;

revoke all on function public.zin_sentence_pilot_snapshot() from public, anon, authenticated;
revoke all on function public.zin_sentence_pilot_edit(text, integer, text, text) from public, anon, authenticated;
revoke all on function public.zin_sentence_pilot_expose(uuid, text, integer, timestamptz) from public, anon, authenticated;
grant execute on function public.zin_sentence_pilot_snapshot() to authenticated;
grant execute on function public.zin_sentence_pilot_edit(text, integer, text, text) to authenticated;
grant execute on function public.zin_sentence_pilot_expose(uuid, text, integer, timestamptz) to authenticated;

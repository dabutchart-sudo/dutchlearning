-- Apply only to the independent private pilot project.
-- Do not expose this schema or grant the synthetic accounts access.
create schema zin_sentence_trial;
revoke all on schema zin_sentence_trial from public, anon, authenticated, service_role;

create table zin_sentence_trial.cards (
  id text primary key check (id ~ '^trial-[0-9]{2}$'),
  source_card_id bigint not null unique,
  dutch text not null check (btrim(dutch) <> ''),
  english text not null check (btrim(english) <> ''),
  partofword text not null,
  sample_group text not null check (sample_group in ('noun','regular_verb','irregular_verb','separable_verb','contrasting_sense')),
  copied_at timestamptz not null default now()
);

create table zin_sentence_trial.sentences (
  id uuid primary key default gen_random_uuid(),
  card_id text not null references zin_sentence_trial.cards(id)
);

create table zin_sentence_trial.revisions (
  sentence_id uuid not null references zin_sentence_trial.sentences(id),
  revision integer not null check (revision > 0),
  nl text not null check (btrim(nl) <> ''),
  en text not null check (btrim(en) <> ''),
  provenance text not null check (provenance = 'saved_original'),
  status text not null default 'pending' check (status = 'pending'),
  copied_at timestamptz not null default now(),
  primary key (sentence_id, revision)
);

alter table zin_sentence_trial.cards enable row level security;
alter table zin_sentence_trial.sentences enable row level security;
alter table zin_sentence_trial.revisions enable row level security;
revoke all on all tables in schema zin_sentence_trial from public, anon, authenticated, service_role;

-- Apply only to the independent private pilot project.
-- Decisions are attached to reviewed revisions. The staging tables and
-- production picker retain their existing release state.
create table zin_sentence_trial.review_decisions (
  sentence_id uuid not null,
  revision integer not null,
  rubric_digest text not null check (rubric_digest ~ '^[0-9a-f]{64}$'),
  candidate_digest text not null check (candidate_digest ~ '^[0-9a-f]{64}$'),
  model text not null,
  status text not null check (status in ('approved','uncertain','rejected')),
  model_status text not null check (model_status in ('approved','uncertain','rejected')),
  checks jsonb not null check (jsonb_typeof(checks) = 'object'),
  reason text not null check (btrim(reason) <> ''),
  estimated_usd_micros integer not null check (estimated_usd_micros between 0 and 2000),
  reviewed_at timestamptz not null,
  primary key (sentence_id, revision, rubric_digest),
  foreign key (sentence_id, revision) references zin_sentence_trial.revisions(sentence_id, revision)
);

alter table zin_sentence_trial.review_decisions enable row level security;
revoke all on table zin_sentence_trial.review_decisions from public, anon, authenticated, service_role;

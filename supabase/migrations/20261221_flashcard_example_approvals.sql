-- DAB-214: optional example trial. This migration has no seed and changes no cards.
-- Only safe status metadata is readable by the Flashcard client's anon key.
-- Review notes and all writes remain service-role only.
create table if not exists public.flashcard_example_approvals (
  card_id bigint primary key references public.cards(id) on delete cascade,
  pair_sha256 text not null check (pair_sha256 ~ '^[0-9a-f]{64}$'),
  status text not null check (status in ('accepted', 'hold', 'rejected')),
  reviewer text not null,
  review_note text,
  reviewed_at timestamptz not null default now()
);

alter table public.flashcard_example_approvals enable row level security;
revoke all on public.flashcard_example_approvals from public, anon, authenticated;
grant select (card_id, pair_sha256, status)
  on public.flashcard_example_approvals to anon, authenticated;
create policy flashcard_example_approvals_read_status
  on public.flashcard_example_approvals for select
  to anon, authenticated using (true);

comment on table public.flashcard_example_approvals is
  'DAB-214 exact saved-pair review metadata. No client write policy; seed only after separate release approval.';

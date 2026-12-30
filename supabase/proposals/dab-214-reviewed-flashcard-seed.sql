-- Separate, approval-gated administrative seed. Supply psql variables owner_id (the
-- verified existing Auth UUID) and approved_pairs (private JSON array of approvals).
-- This stages the trial disabled. It writes only the two new trial tables.
begin;

create temporary table dab214_approved_input (
  card_id bigint primary key check (card_id > 0),
  pair_digest text not null check (pair_digest ~ '^[0-9a-f]{64}$'),
  rubric_digest text not null check (rubric_digest ~ '^[0-9a-f]{64}$'),
  model text not null check (model = 'gpt-6-luna'),
  reviewed_at timestamptz not null
) on commit drop;

insert into dab214_approved_input (card_id,pair_digest,rubric_digest,model,reviewed_at)
select card_id,pair_digest,rubric_digest,model,reviewed_at
from jsonb_to_recordset(:'approved_pairs'::jsonb)
  as a(card_id bigint,pair_digest text,rubric_digest text,model text,reviewed_at timestamptz);

do $$
begin
  if (select count(*) from pg_temp.dab214_approved_input) not between 1 and 18
    or (select count(distinct rubric_digest) from pg_temp.dab214_approved_input) <> 1 then
    raise exception 'Expected one to eighteen approved pairs using the accepted rubric';
  end if;
end;
$$;

insert into zin_flashcard_trial.enrollment (owner_id) values (:'owner_id'::uuid);

insert into zin_flashcard_trial.approvals (owner_id,slot,card_id,pair_digest,rubric_digest,model,reviewed_at)
select :'owner_id'::uuid, row_number() over (order by a.card_id),
  a.card_id,a.pair_digest,a.rubric_digest,a.model,a.reviewed_at
from pg_temp.dab214_approved_input a
join public.cards c on c.id = a.card_id
where a.pair_digest = zin_flashcard_trial.pair_digest(c.id,c.dutch,c.english,c.partofword,c.dutch_sentence,c.english_sentence);

do $$
begin
  if not exists (select from zin_flashcard_trial.approvals) then
    raise exception 'No exact current pairs matched. Trial seed was rolled back.';
  end if;
end;
$$;

select (select count(*) from pg_temp.dab214_approved_input) as candidates,
  count(*) as exact_approvals_seeded from zin_flashcard_trial.approvals;

commit;

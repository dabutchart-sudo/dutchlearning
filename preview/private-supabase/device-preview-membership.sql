-- Time-box device-test access in the isolated pilot project.
alter table zin_sentence_pilot.members
  add column expires_at timestamptz;

create or replace function zin_sentence_pilot.require_member() returns uuid
language plpgsql stable security invoker set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
  if actor is null or not exists (
    select 1 from zin_sentence_pilot.members as m
    where m.user_id = actor and (m.expires_at is null or m.expires_at > now())
  ) then
    raise exception 'This account is not enabled for the synthetic sentence pilot.' using errcode = '42501';
  end if;
  return actor;
end;
$$;

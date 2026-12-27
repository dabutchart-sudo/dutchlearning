-- Keep privileged implementations in the non-exposed schema. The public
-- Data API entry points execute with the caller's role and forward no user ID.
alter function public.zin_sentence_pilot_snapshot() set schema zin_sentence_pilot;
alter function public.zin_sentence_pilot_edit(text, integer, text, text) set schema zin_sentence_pilot;
alter function public.zin_sentence_pilot_expose(uuid, text, integer, timestamptz) set schema zin_sentence_pilot;
grant usage on schema zin_sentence_pilot to authenticated;

create function public.zin_sentence_pilot_snapshot() returns jsonb
language sql stable security invoker set search_path = ''
as $$ select zin_sentence_pilot.zin_sentence_pilot_snapshot(); $$;

create function public.zin_sentence_pilot_edit(p_sentence_id text, p_revision integer, p_nl text, p_en text)
returns integer language sql security invoker set search_path = ''
as $$ select zin_sentence_pilot.zin_sentence_pilot_edit(p_sentence_id, p_revision, p_nl, p_en); $$;

create function public.zin_sentence_pilot_expose(
  p_presentation_id uuid, p_sentence_id text, p_revision integer, p_shown_at timestamptz
) returns boolean language sql security invoker set search_path = ''
as $$ select zin_sentence_pilot.zin_sentence_pilot_expose(p_presentation_id, p_sentence_id, p_revision, p_shown_at); $$;

revoke all on function public.zin_sentence_pilot_snapshot() from public, anon, authenticated;
revoke all on function public.zin_sentence_pilot_edit(text, integer, text, text) from public, anon, authenticated;
revoke all on function public.zin_sentence_pilot_expose(uuid, text, integer, timestamptz) from public, anon, authenticated;
grant execute on function public.zin_sentence_pilot_snapshot() to authenticated;
grant execute on function public.zin_sentence_pilot_edit(text, integer, text, text) to authenticated;
grant execute on function public.zin_sentence_pilot_expose(uuid, text, integer, timestamptz) to authenticated;

-- VocaFlow · cambio 002: cupos de los retos de grupo.
-- Se pega completo en Supabase → SQL Editor → New query → Run (se puede correr más de una vez).
--  1) group_slots(id): cuántos lugares van ocupados en un reto (sin mostrar puntos), para avisar ANTES de jugar
--     si un equipo del 2 vs 2 ya está lleno (o si la batalla de 5 ya tiene 5).
--  2) submit_result: además de lo de antes, no deja pasarse del cupo (2 por equipo en 2 vs 2, 5 en la batalla)
--     ni entrar a un reto de grupo después de 24 h.

create or replace function public.group_slots(p_id uuid)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare c record; v_kind text;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  select id, creator, created_at into c from challenges where id = p_id;
  if c.id is null then return null; end if;
  select result->>'k' into v_kind from challenge_results where challenge_id = p_id and player = c.creator;
  return jsonb_build_object(
    'kind', v_kind,
    'a', (select count(*) from challenge_results where challenge_id = p_id and coalesce(result->>'t', 'A') = 'A'),
    'b', (select count(*) from challenge_results where challenge_id = p_id and result->>'t' = 'B'),
    'total', (select count(*) from challenge_results where challenge_id = p_id),
    'mine', exists (select 1 from challenge_results where challenge_id = p_id and player = auth.uid()),
    'expired', c.created_at < now() - interval '24 hours'
  );
end $$;

create or replace function public.submit_result(p_id uuid, p_result jsonb, p_phrase text default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_creator uuid; v_created timestamptz; v_kind text; v_team text;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  select creator, created_at into v_creator, v_created from challenges where id = p_id and expires_at > now();
  if v_creator is null or v_creator = auth.uid() then return false; end if;
  if exists (select 1 from challenge_results where challenge_id = p_id and player = auth.uid()) then return true; end if;
  select result->>'k' into v_kind from challenge_results where challenge_id = p_id and player = v_creator;
  if v_kind in ('team', 'group') and v_created < now() - interval '24 hours' then return false; end if;
  if v_kind = 'team' then
    v_team := case when p_result->>'t' = 'B' then 'B' else 'A' end;
    if (select count(*) from challenge_results where challenge_id = p_id and coalesce(result->>'t', 'A') = v_team) >= 2 then return false; end if;
  elsif v_kind = 'group' then
    if (select count(*) from challenge_results where challenge_id = p_id) >= 5 then return false; end if;
  end if;
  insert into challenge_results (challenge_id, player, result, phrase) values (p_id, auth.uid(), p_result, p_phrase)
    on conflict do nothing;
  return true;
end $$;

revoke all on function public.group_slots(uuid) from public, anon;
grant execute on function public.group_slots(uuid) to authenticated;
revoke all on function public.submit_result(uuid, jsonb, text) from public, anon;
grant execute on function public.submit_result(uuid, jsonb, text) to authenticated;

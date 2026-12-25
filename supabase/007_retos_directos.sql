-- VocaFlow · cambio 007: retos directos entre amigos (llegan a su app sin enlace) y perfil de amigos.
-- Se pega completo en Supabase → SQL Editor → New query → Run (se puede correr más de una vez).
-- Necesita el 006. La tabla está cerrada (RLS sin políticas): solo se usa con estas funciones.

-- ----- Perfil: resumen del avance que solo ven los amigos -----
alter table public.players add column if not exists stats jsonb check (stats is null or pg_column_size(stats) < 3000);

create or replace function public.player_card(p public.players, p_full boolean)
returns jsonb language sql immutable set search_path = public as $$
  select jsonb_build_object('n', p.name, 'm', p.morph, 'a', p.acc, 'u', case when p_full then p.code else left(p.code, 4) end)
    || case when p_full and p.stats is not null then jsonb_build_object('s', p.stats) else '{}'::jsonb end;
$$;

create or replace function public.friend_sync(p_me jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); v_stats jsonb := case when jsonb_typeof(p_me->'s') = 'object' then p_me->'s' end;
begin
  if v_me is null then raise exception 'sin sesión'; end if;
  insert into players (user_id, code, name, morph, acc, stats)
    values (v_me, p_me->>'u', left(coalesce(nullif(trim(p_me->>'n'), ''), 'Axo'), 16), left(coalesce(p_me->>'m', 'leucistico'), 20),
      case when jsonb_typeof(p_me->'a') = 'array' then p_me->'a' else '[]'::jsonb end, v_stats)
    on conflict (user_id) do update set code = excluded.code, name = excluded.name, morph = excluded.morph, acc = excluded.acc,
      stats = coalesce(excluded.stats, players.stats), updated_at = now();
  return jsonb_build_object(
    'friends', coalesce((select jsonb_agg(player_card(p, true) order by p.name) from friendships f
      join players p on p.user_id = case when f.a = v_me then f.b else f.a end where v_me in (f.a, f.b) and f.accepted), '[]'::jsonb),
    'requests', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'p', player_card(p, false)) order by f.created_at desc) from friendships f
      join players p on p.user_id = f.a where f.b = v_me and not f.accepted), '[]'::jsonb),
    'sent', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'p', player_card(p, false)) order by f.created_at desc) from friendships f
      join players p on p.user_id = f.b where f.a = v_me and not f.accepted), '[]'::jsonb)
  );
end $$;

-- ----- Retos directos -----
create table if not exists public.challenge_invites (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  from_user uuid not null references auth.users(id) on delete cascade,
  lang text check (lang is null or char_length(lang) <= 8),     -- curso de quien reta
  team text check (team is null or team in ('A', 'B')),         -- equipo al que se invita (2 vs 2)
  phrase text check (phrase is null or char_length(phrase) <= 4), -- clave de frase, nunca texto libre
  created_at timestamptz not null default now(),
  primary key (challenge_id, to_user)
);
create index if not exists challenge_invites_to on public.challenge_invites (to_user);
create index if not exists challenge_invites_from on public.challenge_invites (from_user, created_at);
alter table public.challenge_invites enable row level security;

create or replace function public.are_friends(p_a uuid, p_b uuid)
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from friendships where accepted and ((a = p_a and b = p_b) or (a = p_b and b = p_a)));
$$;

-- Mandar un reto a la app de un amigo: 'sent', 'not_friends', 'gone' (venció, o no lo he jugado) o 'full'.
create or replace function public.challenge_send(p_id uuid, p_code text, p_lang text default null, p_team text default null, p_phrase text default null)
returns text language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); v_to uuid;
begin
  if v_me is null then raise exception 'sin sesión'; end if;
  select p.user_id into v_to from players p where p.code = p_code and are_friends(v_me, p.user_id) order by p.updated_at desc limit 1;
  if v_to is null then return 'not_friends'; end if;
  if not exists (select 1 from challenges c join challenge_results r on r.challenge_id = c.id and r.player = v_me where c.id = p_id and c.expires_at > now()) then return 'gone'; end if;
  if (select count(*) from challenge_invites where from_user = v_me and created_at > now() - interval '1 day') >= 100 then return 'full'; end if;
  insert into challenge_invites (challenge_id, to_user, from_user, lang, team, phrase) values (p_id, v_to, v_me, p_lang, p_team, p_phrase)
    on conflict do nothing;
  return 'sent';
end $$;

-- Retos que me mandaron y no he jugado (de amigos, sin vencer: 5 días, o 24 h los de grupo). "from" = quien creó el reto.
create or replace function public.challenge_inbox()
returns jsonb language plpgsql security definer set search_path = public stable as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'seed', c.seed, 'words', c.words, 'tally', c.tally, 'at', c.created_at,
      'from', r.result, 'by', player_card(p, true), 'l', i.lang, 'tm', i.team, 'x', i.phrase) order by i.created_at desc)
    from challenge_invites i
    join challenges c on c.id = i.challenge_id
    join challenge_results r on r.challenge_id = c.id and r.player = c.creator
    join players p on p.user_id = i.from_user
    where i.to_user = auth.uid() and c.creator <> auth.uid() and c.expires_at > now()
      and (coalesce(r.result->>'k', '') = '' or c.created_at > now() - interval '24 hours')
      and are_friends(auth.uid(), i.from_user)
      and not exists (select 1 from challenge_results m where m.challenge_id = c.id and m.player = auth.uid())), '[]'::jsonb);
end $$;

-- "Ahora no": quita el reto de mi lista.
create or replace function public.challenge_decline(p_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  delete from challenge_invites where challenge_id = p_id and to_user = auth.uid();
  return found;
end $$;

revoke all on function public.player_card(public.players, boolean) from public, anon, authenticated;
revoke all on function public.are_friends(uuid, uuid) from public, anon, authenticated;
revoke all on function public.friend_sync(jsonb) from public, anon;
revoke all on function public.challenge_send(uuid, text, text, text, text) from public, anon;
revoke all on function public.challenge_inbox() from public, anon;
revoke all on function public.challenge_decline(uuid) from public, anon;
grant execute on function public.friend_sync(jsonb) to authenticated;
grant execute on function public.challenge_send(uuid, text, text, text, text) to authenticated;
grant execute on function public.challenge_inbox() to authenticated;
grant execute on function public.challenge_decline(uuid) to authenticated;

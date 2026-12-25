-- VocaFlow · cambio 006: amigos (agregar por nombre#número o por enlace).
-- Se pega completo en Supabase → SQL Editor → New query → Run (se puede correr más de una vez).
-- Las tablas están cerradas (RLS sin políticas): solo se usan con estas funciones.

-- Tarjeta de cada jugador (lo que ven sus amigos). code = "4358-k3x9q0zp": los 4 dígitos son públicos;
-- el código completo solo se entrega a sus amigos.
create table if not exists public.players (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code text not null check (code ~ '^\d{4}-[a-z0-9]{8}$'),
  name text not null check (char_length(name) between 1 and 16),
  morph text not null default 'leucistico' check (char_length(morph) <= 20),
  acc jsonb not null default '[]' check (pg_column_size(acc) < 600),
  updated_at timestamptz not null default now()
);
create index if not exists players_name on public.players (lower(name), left(code, 4));
create index if not exists players_code on public.players (code);

-- a = quien mandó la solicitud, b = quien la recibe.
create table if not exists public.friendships (
  a uuid not null references auth.users(id) on delete cascade,
  b uuid not null references auth.users(id) on delete cascade,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (a, b),
  check (a <> b)
);
create index if not exists friendships_b on public.friendships (b);

alter table public.players enable row level security;
alter table public.friendships enable row level security;

-- Tarjeta en el formato de la app. p_full: con el código completo (solo para amigos).
create or replace function public.player_card(p public.players, p_full boolean)
returns jsonb language sql immutable set search_path = public as $$
  select jsonb_build_object('n', p.name, 'm', p.morph, 'a', p.acc, 'u', case when p_full then p.code else left(p.code, 4) end);
$$;

create or replace function public.friend_count(p_user uuid)
returns bigint language sql security definer set search_path = public stable as $$
  select count(*) from friendships where p_user in (a, b);
$$;

-- Guarda mi tarjeta y devuelve mis amigos, las solicitudes que recibí y las que mandé.
create or replace function public.friend_sync(p_me jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid();
begin
  if v_me is null then raise exception 'sin sesión'; end if;
  insert into players (user_id, code, name, morph, acc)
    values (v_me, p_me->>'u', left(coalesce(nullif(trim(p_me->>'n'), ''), 'Axo'), 16), left(coalesce(p_me->>'m', 'leucistico'), 20),
      case when jsonb_typeof(p_me->'a') = 'array' then p_me->'a' else '[]'::jsonb end)
    on conflict (user_id) do update set code = excluded.code, name = excluded.name, morph = excluded.morph, acc = excluded.acc, updated_at = now();
  return jsonb_build_object(
    'friends', coalesce((select jsonb_agg(player_card(p, true) order by p.name) from friendships f
      join players p on p.user_id = case when f.a = v_me then f.b else f.a end where v_me in (f.a, f.b) and f.accepted), '[]'::jsonb),
    'requests', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'p', player_card(p, false)) order by f.created_at desc) from friendships f
      join players p on p.user_id = f.a where f.b = v_me and not f.accepted), '[]'::jsonb),
    'sent', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'p', player_card(p, false)) order by f.created_at desc) from friendships f
      join players p on p.user_id = f.b where f.a = v_me and not f.accepted), '[]'::jsonb)
  );
end $$;

-- Buscar por nombre y número exactos (Axozer#4358). Puede haber más de uno: se elige por su Axo.
create or replace function public.friend_find(p_name text, p_digits text)
returns jsonb language plpgsql security definer set search_path = public stable as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', t.user_id, 'p', player_card(t, false))) from (
    select p.* from players p where lower(p.name) = lower(trim(p_name)) and left(p.code, 4) = p_digits and p.user_id <> auth.uid()
    order by p.updated_at desc limit 5) t), '[]'::jsonb);
end $$;

-- Une a dos jugadores: 'sent' (falta que acepte), 'friends' o 'full'. p_direct: sin esperar (enlace de amigo).
create or replace function public.friend_link(p_me uuid, p_other uuid, p_direct boolean)
returns text language plpgsql security definer set search_path = public as $$
begin
  if p_other is null or p_other = p_me then return 'unknown'; end if;
  if exists (select 1 from friendships where accepted and ((a = p_me and b = p_other) or (a = p_other and b = p_me))) then return 'friends'; end if;
  -- Si la otra persona ya me la había mandado, pedirla es aceptarla.
  if p_direct or exists (select 1 from friendships where a = p_other and b = p_me) then
    update friendships set accepted = true where (a = p_me and b = p_other) or (a = p_other and b = p_me);
    if found then
      delete from friendships where a = p_me and b = p_other and exists (select 1 from friendships where a = p_other and b = p_me);
      return 'friends';
    end if;
  end if;
  if exists (select 1 from friendships where a = p_me and b = p_other) then return 'sent'; end if;
  if friend_count(p_me) >= 200 or friend_count(p_other) >= 200
    or (select count(*) from friendships where a = p_me and created_at > now() - interval '1 day') >= 50 then return 'full'; end if;
  insert into friendships (a, b, accepted) values (p_me, p_other, p_direct) on conflict do nothing;
  return case when p_direct then 'friends' else 'sent' end;
end $$;

create or replace function public.friend_request(p_id uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if not exists (select 1 from players where user_id = p_id) then return 'unknown'; end if;
  return friend_link(auth.uid(), p_id, false);
end $$;

-- Enlace de amigo: trae el código completo que esa persona compartió, así que se agregan de una vez.
-- Si el código está en dos cuentas (invitado y cuenta guardada), se prefiere la guardada y luego la más reciente.
create or replace function public.friend_by_code(p_code text)
returns text language plpgsql security definer set search_path = public as $$
declare v_other uuid;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  select p.user_id into v_other from players p join auth.users u on u.id = p.user_id
    where p.code = p_code and p.user_id <> auth.uid() order by coalesce(u.is_anonymous, false), p.updated_at desc limit 1;
  return friend_link(auth.uid(), v_other, true);
end $$;

create or replace function public.friend_answer(p_id uuid, p_ok boolean)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if p_ok then update friendships set accepted = true where a = p_id and b = auth.uid();
  else delete from friendships where a = p_id and b = auth.uid() and not accepted; end if;
  return found;
end $$;

create or replace function public.friend_remove(p_code text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  delete from friendships f using players p
    where p.code = p_code and ((f.a = auth.uid() and f.b = p.user_id) or (f.b = auth.uid() and f.a = p.user_id));
  return found;
end $$;

-- Funciones internas: nadie las llama desde la app.
revoke all on function public.player_card(public.players, boolean) from public, anon, authenticated;
revoke all on function public.friend_count(uuid) from public, anon, authenticated;
revoke all on function public.friend_link(uuid, uuid, boolean) from public, anon, authenticated;
revoke all on function public.friend_sync(jsonb) from public, anon;
revoke all on function public.friend_find(text, text) from public, anon;
revoke all on function public.friend_request(uuid) from public, anon;
revoke all on function public.friend_by_code(text) from public, anon;
revoke all on function public.friend_answer(uuid, boolean) from public, anon;
revoke all on function public.friend_remove(text) from public, anon;
grant execute on function public.friend_sync(jsonb) to authenticated;
grant execute on function public.friend_find(text, text) to authenticated;
grant execute on function public.friend_request(uuid) to authenticated;
grant execute on function public.friend_by_code(text) to authenticated;
grant execute on function public.friend_answer(uuid, boolean) to authenticated;
grant execute on function public.friend_remove(text) to authenticated;

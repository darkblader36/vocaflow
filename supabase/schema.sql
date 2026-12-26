-- VocaFlow · esquema del servidor (Supabase). Se aplica una vez en el proyecto "vocaflow".
-- Después correr los cambios en orden: 002_cupos.sql, 003_progreso.sql, 004_trio.sql, 005_reto_del_dia.sql, 006_amigos.sql, 007_retos_directos.sql, 008_reto_del_dia_por_idioma.sql.
-- Cuentas: anónimas automáticas (Auth → Anonymous sign-ins), luego se pueden "guardar" con Apple/Google/correo.
-- Seguridad: las tablas tienen RLS activado y SIN políticas (nadie las lee ni escribe directo);
-- todo pasa por funciones SECURITY DEFINER que validan lo que reciben. La clave pública de la app solo
-- puede llamar a esas funciones, y solo con sesión iniciada.

create extension if not exists pg_cron with schema pg_catalog;

-- Perfil público mínimo (lo que ven los amigos): nombre y aspecto del Axo.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  axo_name text not null default 'Axo' check (char_length(axo_name) between 1 and 16),
  morph text not null default 'leucistico' check (char_length(morph) <= 20),
  acc text[] not null default '{}' check (cardinality(acc) <= 8),
  is_premium boolean not null default false, -- lo pondrá el servidor de cobros (RevenueCat), nunca la app
  updated_at timestamptz not null default now()
);

-- Retos: 1 vs 1 por ahora; 'team' (2 vs 2) y 'group' (hasta 5) después.
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'duel' check (kind in ('duel', 'team', 'group')),
  creator uuid not null references auth.users(id) on delete cascade,
  seed bigint not null,
  words int[] not null check (cardinality(words) between 3 and 10),
  phrase text check (phrase is null or char_length(phrase) <= 4),
  tally int[] check (tally is null or cardinality(tally) = 3),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '5 days'
);

create table if not exists public.challenge_results (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  player uuid not null references auth.users(id) on delete cascade,
  result jsonb not null check (pg_column_size(result) < 2000), -- { n, m, a, p, c, q }
  phrase text check (phrase is null or char_length(phrase) <= 4),
  played_at timestamptz not null default now(),
  primary key (challenge_id, player)
);

alter table public.profiles enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_results enable row level security;

-- Crear un reto con el resultado de quien lo crea. Devuelve el id (va dentro del enlace).
create or replace function public.create_challenge(p_seed bigint, p_words int[], p_result jsonb, p_phrase text default null, p_tally int[] default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if (select count(*) from challenges where creator = auth.uid() and created_at > now() - interval '1 day') >= 50 then
    raise exception 'demasiados retos hoy';
  end if;
  insert into challenges (creator, seed, words, phrase, tally) values (auth.uid(), p_seed, p_words, p_phrase, p_tally) returning id into v_id;
  insert into challenge_results (challenge_id, player, result) values (v_id, auth.uid(), p_result);
  return v_id;
end $$;

-- Guardar el resultado de un amigo (una vez por reto, solo si no venció y no es quien lo creó).
create or replace function public.submit_result(p_id uuid, p_result jsonb, p_phrase text default null)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if not exists (select 1 from challenges where id = p_id and expires_at > now() and creator <> auth.uid()) then return false; end if;
  insert into challenge_results (challenge_id, player, result, phrase) values (p_id, auth.uid(), p_result, p_phrase)
    on conflict do nothing;
  return true;
end $$;

-- Mis retos: los que creé o jugué (de los últimos 90 días), con todos sus resultados.
create or replace function public.my_challenges()
returns table (id uuid, kind text, seed bigint, words int[], phrase text, tally int[], created_at timestamptz, expires_at timestamptz, mine boolean, results jsonb)
language sql security definer set search_path = public stable as $$
  select c.id, c.kind, c.seed, c.words, c.phrase, c.tally, c.created_at, c.expires_at, c.creator = auth.uid(),
    (select coalesce(jsonb_agg(jsonb_build_object('player_is_me', r.player = auth.uid(), 'result', r.result, 'phrase', r.phrase, 'played_at', r.played_at) order by r.played_at), '[]'::jsonb)
       from challenge_results r where r.challenge_id = c.id)
  from challenges c
  where c.created_at > now() - interval '90 days'
    and (c.creator = auth.uid() or exists (select 1 from challenge_results r where r.challenge_id = c.id and r.player = auth.uid()))
  order by c.created_at desc
  limit 100;
$$;

revoke all on function public.create_challenge(bigint, int[], jsonb, text, int[]) from public, anon;
revoke all on function public.submit_result(uuid, jsonb, text) from public, anon;
revoke all on function public.my_challenges() from public, anon;
grant execute on function public.create_challenge(bigint, int[], jsonb, text, int[]) to authenticated;
grant execute on function public.submit_result(uuid, jsonb, text) to authenticated;
grant execute on function public.my_challenges() to authenticated;

-- Limpieza diaria: retos que nadie contestó en 5 días (solo tienen el resultado de quien los creó).
select cron.schedule('vocaflow-expire-challenges', '17 9 * * *', $$
  delete from public.challenges c
  where c.expires_at < now()
    and (select count(*) from public.challenge_results r where r.challenge_id = c.id) <= 1;
$$);

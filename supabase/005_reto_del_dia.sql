-- VocaFlow · cambio 005: reto del día (las mismas 10 palabras para todos; tabla del día).
-- Se pega completo en Supabase → SQL Editor → New query → Run (se puede correr más de una vez).
-- La tabla está cerrada (RLS sin políticas): solo se usa con estas funciones.

create table if not exists public.daily_results (
  day date not null,
  player uuid not null references auth.users(id) on delete cascade,
  result jsonb not null check (pg_column_size(result) < 2000), -- { n, m, a, p, c, b }
  points int not null check (points between 0 and 1500),
  played_at timestamptz not null default now(),
  primary key (day, player)
);
create index if not exists daily_results_rank on public.daily_results (day, points desc, played_at);
alter table public.daily_results enable row level security;

-- Guardar mi resultado del día (una sola vez; el día es el del celular, se acepta ±1 por las zonas horarias).
create or replace function public.submit_daily(p_day date, p_result jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_points int;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if p_day < current_date - 1 or p_day > current_date + 1 then return false; end if;
  v_points := greatest(0, least(1500, coalesce((p_result->>'p')::int, 0)));
  insert into daily_results (day, player, result, points) values (p_day, auth.uid(), p_result, v_points)
    on conflict do nothing;
  return true;
end $$;

-- Tabla del día: total de jugadores, mi lugar y los 10 mejores (sin datos privados: nombre y Axo).
create or replace function public.daily_board(p_day date)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare v_me record; v_rank int;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  select points, played_at, result into v_me from daily_results where day = p_day and player = auth.uid();
  if found then
    select count(*) + 1 into v_rank from daily_results
      where day = p_day and (points > v_me.points or (points = v_me.points and played_at < v_me.played_at));
  end if;
  return jsonb_build_object(
    'total', (select count(*) from daily_results where day = p_day),
    'rank', v_rank,
    'top', coalesce((select jsonb_agg(jsonb_build_object('r', t.result, 'me', t.player = auth.uid()) order by t.points desc, t.played_at)
      from (select * from daily_results where day = p_day order by points desc, played_at limit 10) t), '[]'::jsonb)
  );
end $$;

revoke all on function public.submit_daily(date, jsonb) from public, anon;
revoke all on function public.daily_board(date) from public, anon;
grant execute on function public.submit_daily(date, jsonb) to authenticated;
grant execute on function public.daily_board(date) to authenticated;

-- Limpieza: se guardan solo los últimos 30 días.
select cron.schedule('vocaflow-daily-cleanup', '23 9 * * *', $$ delete from public.daily_results where day < current_date - 30; $$);

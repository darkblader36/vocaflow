-- VocaFlow · cambio 008: la tabla del reto del día es una por idioma que se aprende (inglés, francés, japonés…).
-- Se pega completo en Supabase → SQL Editor → New query → Run (se puede correr más de una vez).
-- Necesita el 005. No borra nada: los resultados que ya había quedan en la tabla de inglés.

alter table public.daily_results add column if not exists lang text not null default 'en'
  check (lang in ('en', 'es', 'fr', 'de', 'ja', 'it', 'ko'));
alter table public.daily_results drop constraint if exists daily_results_pkey;
alter table public.daily_results add primary key (day, lang, player);
drop index if exists public.daily_results_rank;
create index daily_results_rank on public.daily_results (day, lang, points desc, played_at);

-- Las funciones de antes (sin idioma) se cambian por estas; quien tenga la app vieja abierta cuenta en inglés.
drop function if exists public.submit_daily(date, jsonb);
drop function if exists public.daily_board(date);

-- Guardar mi resultado del día en un idioma (una sola vez; el día es el del celular, se acepta ±1 por las zonas horarias).
create or replace function public.submit_daily(p_day date, p_result jsonb, p_lang text default 'en')
returns boolean language plpgsql security definer set search_path = public as $$
declare v_points int;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if p_day < current_date - 1 or p_day > current_date + 1 then return false; end if;
  v_points := greatest(0, least(1500, coalesce((p_result->>'p')::int, 0)));
  insert into daily_results (day, lang, player, result, points) values (p_day, p_lang, auth.uid(), p_result, v_points)
    on conflict do nothing;
  return true;
end $$;

-- Tabla del día de un idioma: total de jugadores, mi lugar y los 10 mejores (sin datos privados: nombre y Axo).
create or replace function public.daily_board(p_day date, p_lang text default 'en')
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare v_me record; v_rank int;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  select points, played_at, result into v_me from daily_results where day = p_day and lang = p_lang and player = auth.uid();
  if found then
    select count(*) + 1 into v_rank from daily_results
      where day = p_day and lang = p_lang and (points > v_me.points or (points = v_me.points and played_at < v_me.played_at));
  end if;
  return jsonb_build_object(
    'total', (select count(*) from daily_results where day = p_day and lang = p_lang),
    'rank', v_rank,
    'top', coalesce((select jsonb_agg(jsonb_build_object('r', t.result, 'me', t.player = auth.uid()) order by t.points desc, t.played_at)
      from (select * from daily_results where day = p_day and lang = p_lang order by points desc, played_at limit 10) t), '[]'::jsonb)
  );
end $$;

revoke all on function public.submit_daily(date, jsonb, text) from public, anon;
revoke all on function public.daily_board(date, text) from public, anon;
grant execute on function public.submit_daily(date, jsonb, text) to authenticated;
grant execute on function public.daily_board(date, text) to authenticated;

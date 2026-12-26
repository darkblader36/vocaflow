-- VocaFlow · cambio 009: medición anónima de uso (cuántos regresan, dónde se van y cuántos tocan Premium).
-- Se pega completo en Supabase → SQL Editor → New query → Run (se puede correr más de una vez).
-- Privacidad: "person" es un número al azar del celular; no se guarda la cuenta, el nombre ni el correo.
-- Después, para ver el reporte en la app (Perfil → Datos de la app), agregar la cuenta del dueño una vez:
--   insert into public.stats_owners select id from auth.users where email = 'CORREO_DEL_DUEÑO' on conflict do nothing returning 'listo';

create table if not exists public.usage_stats (
  person uuid not null,
  day date not null,
  event text not null,
  detail text not null default '',
  n int not null,
  primary key (person, day, event, detail)
);
create index if not exists usage_stats_event on public.usage_stats (event, day);
create table if not exists public.stats_owners (user_id uuid primary key references auth.users on delete cascade);
alter table public.usage_stats enable row level security;
alter table public.stats_owners enable row level security;
revoke all on public.usage_stats, public.stats_owners from public, anon, authenticated;

-- La app manda los totales del día de un celular; repetir el envío no cuenta doble.
create or replace function public.track(p_id uuid, p_rows jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if p_id is null or jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 400 then return false; end if;
  insert into usage_stats as s (person, day, event, detail, n)
    select p_id, r.d, r.e, coalesce(r.x, ''), max(least(r.n, 1440))
    from jsonb_to_recordset(p_rows) as r(d date, e text, x text, n int)
    where r.d between current_date - 8 and current_date + 1 and r.n > 0
      and r.e in ('install', 'old', 'open', 'min', 'onboard', 'lesson_start', 'lesson_end', 'lesson_leave', 'exam_pass', 'exam_fail',
                  'boss_win', 'boss_lose', 'paywall', 'premium_tap', 'duel')
      and length(coalesce(r.x, '')) <= 60 and coalesce(r.x, '') !~ '[<>"|\\]'
    group by 1, 2, 3, 4
  on conflict (person, day, event, detail) do update set n = greatest(s.n, excluded.n);
  return true;
end $$;

create or replace function public.is_stats_owner()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from stats_owners where user_id = auth.uid());
$$;

-- Reporte (solo la cuenta del dueño). p_me: el celular del dueño, que no debe contar.
create or replace function public.stats_report(p_me uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v jsonb; v_today date := (now() at time zone 'America/Mexico_City')::date; -- el día del dueño, no el de Londres
begin
  if not is_stats_owner() then return null; end if;
  delete from usage_stats where person = p_me or day < v_today - 400;
  with
  act as (select distinct person, day from usage_stats),
  news as (select person, min(day) as first from usage_stats where event = 'install' group by person),
  steps as ( -- hasta dónde llegó cada persona nueva
    select w.person, w.first,
      (select max(day) from act a where a.person = w.person) as last,
      exists (select 1 from usage_stats u where u.person = w.person and u.event = 'onboard') as onboard,
      exists (select 1 from usage_stats u where u.person = w.person and u.event = 'lesson_start') as started,
      coalesce((select sum(n) from usage_stats u where u.person = w.person and u.event = 'lesson_end'), 0) as lessons,
      exists (select 1 from usage_stats u where u.person = w.person and u.event = 'exam_pass') as exam,
      exists (select 1 from usage_stats u where u.person = w.person and u.event = 'boss_win') as boss,
      exists (select 1 from usage_stats u where u.person = w.person and u.event = 'duel') as duel,
      exists (select 1 from usage_stats u where u.person = w.person and u.event = 'paywall') as paywall,
      exists (select 1 from usage_stats u where u.person = w.person and u.event = 'premium_tap') as premium
    from news w)
  select jsonb_build_object(
    'today', (select count(*) from act where day = v_today),
    'week', (select count(distinct person) from act where day > v_today - 7),
    'month', (select count(distinct person) from act where day > v_today - 30),
    'total', (select count(distinct person) from act),
    'new', (select count(*) from news),
    'minutes', (select round(avg(m), 1) from (select sum(n) filter (where event = 'min') as m from usage_stats where day > v_today - 30 group by person, day) t),
    'days', (select jsonb_agg(jsonb_build_object('d', g::date,
        'a', (select count(*) from act where day = g::date), 'n', (select count(*) from news where first = g::date)) order by g)
      from generate_series(v_today - 13, v_today, interval '1 day') g),
    -- Regresó: volvió a abrir la app ese día o después. "of": a cuántas ya les pasaron esos días.
    'back', (select jsonb_agg(jsonb_build_object('day', k,
        'of', (select count(*) from steps where first + k < v_today),
        'n', (select count(*) from steps where first + k < v_today and last >= first + k)) order by k)
      from unnest(array[1, 7, 30]) k),
    'funnel', (select jsonb_build_object('onboard', count(*) filter (where onboard), 'started', count(*) filter (where started),
        'one', count(*) filter (where lessons >= 1), 'three', count(*) filter (where lessons >= 3), 'exam', count(*) filter (where exam),
        'boss', count(*) filter (where boss), 'duel', count(*) filter (where duel), 'paywall', count(*) filter (where paywall), 'premium', count(*) filter (where premium)) from steps),
    -- Personas nuevas que llevan 3 días o más sin abrir la app: hasta dónde llegaron.
    'gone', (select jsonb_build_object('total', count(*), 'welcome', count(*) filter (where not onboard),
        'nolesson', count(*) filter (where onboard and not started), 'half', count(*) filter (where onboard and started and lessons = 0),
        'one', count(*) filter (where onboard and lessons = 1), 'few', count(*) filter (where onboard and lessons between 2 and 5),
        'many', count(*) filter (where onboard and lessons > 5)) from steps where last < v_today - 3),
    -- Lecciones que más personas empezaron y no terminaron.
    'lessons', (select coalesce(jsonb_agg(to_jsonb(t) order by t.s - t.f desc, t.s desc), '[]'::jsonb) from (
      select detail as x, count(distinct person) filter (where event = 'lesson_start') as s, count(distinct person) filter (where event = 'lesson_end') as f
      from usage_stats where event in ('lesson_start', 'lesson_end') and detail <> 'review' group by detail
      having count(distinct person) filter (where event = 'lesson_start') > count(distinct person) filter (where event = 'lesson_end')
      order by count(distinct person) filter (where event = 'lesson_start') - count(distinct person) filter (where event = 'lesson_end') desc limit 8) t),
    'groups', (select coalesce(jsonb_object_agg(event, rows), '{}'::jsonb) from (
      select event, jsonb_agg(jsonb_build_object('x', detail, 'p', p, 'n', n) order by p desc, n desc) as rows from (
        select event, detail, count(distinct person) as p, sum(n) as n from usage_stats
        where event in ('open', 'duel', 'paywall', 'premium_tap', 'onboard') group by event, detail) q group by event) z)
  ) into v;
  return v;
end $$;

revoke all on function public.track(uuid, jsonb) from public, anon;
revoke all on function public.is_stats_owner() from public, anon;
revoke all on function public.stats_report(uuid) from public, anon;
grant execute on function public.track(uuid, jsonb) to authenticated;
grant execute on function public.is_stats_owner() to authenticated;
grant execute on function public.stats_report(uuid) to authenticated;

-- VocaFlow · cambio 003: guardar el progreso en la cuenta (para recuperarlo en otro celular o navegador).
-- Se pega completo en Supabase → SQL Editor → New query → Run (se puede correr más de una vez).
-- La tabla está cerrada (RLS sin políticas): solo se llega con estas funciones y cada quien solo ve lo suyo.

create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 1500000),
  updated_at timestamptz not null default now()
);
alter table public.user_progress enable row level security;

-- Guardar (reemplaza la copia anterior de este usuario). Devuelve la hora del servidor.
create or replace function public.save_progress(p_data jsonb)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare v_now timestamptz := now();
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  insert into user_progress (user_id, data, updated_at) values (auth.uid(), p_data, v_now)
    on conflict (user_id) do update set data = excluded.data, updated_at = v_now;
  return v_now;
end $$;

-- Leer la copia guardada de este usuario ({ data, updated_at } o null).
create or replace function public.load_progress()
returns jsonb language sql security definer set search_path = public stable as $$
  select jsonb_build_object('data', data, 'updated_at', updated_at) from user_progress where user_id = auth.uid();
$$;

revoke all on function public.save_progress(jsonb) from public, anon;
revoke all on function public.load_progress() from public, anon;
grant execute on function public.save_progress(jsonb) to authenticated;
grant execute on function public.load_progress() to authenticated;

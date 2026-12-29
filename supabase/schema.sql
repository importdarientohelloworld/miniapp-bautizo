-- ============================================================================
-- Miniapp Bautizo — Esquema Supabase (Tabla + RLS + 3 RPCs)
-- ============================================================================
-- IMPORTANTE:
--   1. Ejecuta este script en Supabase SQL Editor.
--   2. ANTES de darle Run, reemplaza '2027' por tu PIN numérico real en
--      las funciones admin_list_rsvps y admin_delete_rsvp.
--   3. La tabla public.rsvps tiene RLS activado SIN políticas públicas:
--      el frontend usa EXCLUSIVAMENTE estas 3 RPCs con la publishable key.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Tabla principal de confirmaciones
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_id text not null unique,
  family_name text not null,
  attending boolean not null,
  adults integer not null default 0,
  children integer not null default 0,
  total_guests integer generated always as (adults + children) stored,
  max_guests integer,
  message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rsvps_family_name_len check (char_length(btrim(family_name)) between 1 and 120),
  constraint rsvps_guest_id_len check (char_length(btrim(guest_id)) between 8 and 100),
  constraint rsvps_counts_non_negative check (adults >= 0 and children >= 0),
  constraint rsvps_attending_logic check (
    (attending = false and adults = 0 and children = 0)
    or (attending = true and (adults + children) >= 1)
  ),
  constraint rsvps_max_guests_valid check (
    max_guests is null or (max_guests >= 1 and (adults + children) <= max_guests)
  ),
  constraint rsvps_message_len check (message is null or char_length(message) <= 600)
);

-- Índice para ordenar confirmaciones recientes rápidamente
create index if not exists idx_rsvps_updated_at on public.rsvps (updated_at desc);

-- Trigger para mantener updated_at al día
create or replace function public.set_rsvps_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_rsvps_updated_at on public.rsvps;
create trigger trg_rsvps_updated_at
  before update on public.rsvps
  for each row
  execute function public.set_rsvps_updated_at();

-- 2. Seguridad RLS estricta (sin políticas públicas)
alter table public.rsvps enable row level security;
revoke all on table public.rsvps from public, anon, authenticated;

-- 3. RPC Pública: enviar o actualizar confirmación (upsert por guest_id)
create or replace function public.submit_rsvp(
  p_guest_id text,
  p_family_name text,
  p_attending boolean,
  p_adults integer,
  p_children integer,
  p_max_guests integer default null,
  p_message text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guest_id text := btrim(coalesce(p_guest_id, ''));
  v_family_name text := btrim(coalesce(p_family_name, ''));
  v_message text := nullif(btrim(coalesce(p_message, '')), '');
  v_adults integer := greatest(coalesce(p_adults, 0), 0);
  v_children integer := greatest(coalesce(p_children, 0), 0);
  v_existing_max integer;
  v_effective_max integer;
  v_row public.rsvps%rowtype;
begin
  if char_length(v_guest_id) < 8 or char_length(v_guest_id) > 100 then
    raise exception 'IDENTIFICADOR_INVALIDO: El identificador de invitado no es válido.'
      using errcode = '22023';
  end if;

  if char_length(v_family_name) < 1 or char_length(v_family_name) > 120 then
    raise exception 'NOMBRE_INVALIDO: Por favor ingresa tu nombre o familia (máx. 120 caracteres).'
      using errcode = '22023';
  end if;

  if v_message is not null and char_length(v_message) > 600 then
    v_message := left(v_message, 600);
  end if;

  if p_max_guests is not null and p_max_guests < 1 then
    raise exception 'CUPO_INVALIDO: El cupo máximo debe ser al menos 1.'
      using errcode = '22023';
  end if;

  -- Preserva el cupo ya registrado para impedir que un invitado lo elimine quitando ?max= de la URL
  select max_guests into v_existing_max
  from public.rsvps
  where guest_id = v_guest_id;

  v_effective_max := coalesce(v_existing_max, p_max_guests);

  if p_attending = false then
    v_adults := 0;
    v_children := 0;
  else
    if (v_adults + v_children) < 1 then
      raise exception 'ASISTENTES_INVALIDOS: Debes indicar al menos 1 asistente.'
        using errcode = '22023';
    end if;

    if v_effective_max is not null and (v_adults + v_children) > v_effective_max then
      raise exception 'CUPO_EXCEDIDO: El cupo reservado es de hasta % personas.', v_effective_max
        using errcode = '22023';
    end if;
  end if;

  insert into public.rsvps (
    guest_id,
    family_name,
    attending,
    adults,
    children,
    max_guests,
    message
  )
  values (
    v_guest_id,
    v_family_name,
    p_attending,
    v_adults,
    v_children,
    v_effective_max,
    v_message
  )
  on conflict (guest_id) do update
  set
    family_name = excluded.family_name,
    attending = excluded.attending,
    adults = excluded.adults,
    children = excluded.children,
    max_guests = coalesce(public.rsvps.max_guests, excluded.max_guests),
    message = excluded.message,
    updated_at = now()
  returning * into v_row;

  return jsonb_build_object(
    'id', v_row.id,
    'guest_id', v_row.guest_id,
    'family_name', v_row.family_name,
    'attending', v_row.attending,
    'adults', v_row.adults,
    'children', v_row.children,
    'total_guests', v_row.total_guests,
    'max_guests', v_row.max_guests,
    'message', v_row.message,
    'updated_at', v_row.updated_at
  );
end;
$$;

-- 4. RPC Admin: listar confirmaciones (validar PIN)
create or replace function public.admin_list_rsvps(p_pin text)
returns setof public.rsvps
language plpgsql
security definer
set search_path = public
as $$
declare
  -- CAMBIA '2027' POR TU PIN NUMÉRICO REAL ANTES DE EJECUTAR
  v_expected_pin constant text := '2027';
begin
  if btrim(coalesce(p_pin, '')) <> v_expected_pin then
    raise exception 'PIN_INVALIDO: El PIN ingresado es incorrecto.'
      using errcode = '28000';
  end if;

  return query
    select *
    from public.rsvps
    order by updated_at desc;
end;
$$;

-- 5. RPC Admin: eliminar confirmación (validar PIN)
create or replace function public.admin_delete_rsvp(p_pin text, p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  -- CAMBIA '2027' POR TU PIN NUMÉRICO REAL ANTES DE EJECUTAR
  v_expected_pin constant text := '2027';
begin
  if btrim(coalesce(p_pin, '')) <> v_expected_pin then
    raise exception 'PIN_INVALIDO: El PIN ingresado es incorrecto.'
      using errcode = '28000';
  end if;

  delete from public.rsvps where id = p_id;
  return found;
end;
$$;

-- 6. Permisos de ejecución (solo RPCs expuestas a anon/authenticated)
revoke all on function public.submit_rsvp(text, text, boolean, integer, integer, integer, text) from public;
revoke all on function public.admin_list_rsvps(text) from public;
revoke all on function public.admin_delete_rsvp(text, uuid) from public;

grant execute on function public.submit_rsvp(text, text, boolean, integer, integer, integer, text) to anon, authenticated;
grant execute on function public.admin_list_rsvps(text) to anon, authenticated;
grant execute on function public.admin_delete_rsvp(text, uuid) to anon, authenticated;

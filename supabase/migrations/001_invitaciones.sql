-- ═══════════════════════════════════════════════════════════════════════════
-- 001_invitaciones.sql
-- Tabla `invitaciones` para administrar las invitaciones de clientes:
-- esquema, índices, triggers, RLS y función de expiración automática.
--
-- Se corre en el SQL Editor de Supabase. Es idempotente: se puede volver a
-- correr sin romper nada (crea lo que falta y reemplaza funciones/políticas).
-- No toca la tabla `photos` ni `song_requests`.
-- ═══════════════════════════════════════════════════════════════════════════

-- gen_random_uuid() es nativa de Postgres 13+ (Supabase usa 15+): no hace
-- falta ninguna extensión.

-- ─── 1. Tabla ───────────────────────────────────────────────────────────────

create table if not exists public.invitaciones (
  id                uuid primary key default gen_random_uuid(),

  -- Identificador del link: /<diseno>/<slug>. Es único POR DISEÑO (ver la
  -- restricción invitaciones_diseno_slug_key más abajo), porque hoy
  -- "israel-y-marisol" existe a la vez en qori, chosas, oliva, etc.
  slug              text not null,
  diseno            text not null,
  estado            text not null default 'activa',

  fecha_evento      timestamptz not null,
  -- Si se deja en null, el trigger la calcula como fecha_evento + 3 días.
  -- También se puede fijar a mano.
  fecha_expiracion  timestamptz,
  -- La pone el trigger cuando la fila pasa a 'expirada'. Es la referencia
  -- para borrarla 30 días después.
  expirada_en       timestamptz,
  -- true si se archivó a mano antes de tiempo (estado 'expirada' anticipado).
  archivada_manual  boolean not null default false,

  -- Textos editables de la invitación
  nombre_1          text,
  nombre_2          text,           -- null en cumpleaños
  titulo            text,           -- p. ej. el nombre del cumpleañero
  fecha_texto       text,           -- "12 de septiembre de 2026"
  hora_texto        text,
  lugar_nombre      text,
  lugar_direccion   text,
  lugar_lat         numeric,
  lugar_lng         numeric,
  whatsapp          text,           -- solo dígitos con código de país: 51993092110
  mensaje_whatsapp  text,
  rsvp_fecha_limite text,
  -- Lo propio de cada diseño: itinerario, colores, textos personalizados...
  datos_extra       jsonb not null default '{}'::jsonb,

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Restricciones con nombre, agregadas aparte para que la migración pueda
-- correrse otra vez sin error ("already exists").
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'invitaciones_diseno_slug_key') then
    alter table public.invitaciones
      add constraint invitaciones_diseno_slug_key unique (diseno, slug);
  end if;

  if not exists (select 1 from pg_constraint where conname = 'invitaciones_diseno_check') then
    alter table public.invitaciones
      add constraint invitaciones_diseno_check check (diseno in (
        'qori', 'chosas', 'playa', 'oliva', 'tortuga-tropical', 'cabo-azul', 'kpop-guerreras'
      ));
  end if;

  if not exists (select 1 from pg_constraint where conname = 'invitaciones_estado_check') then
    alter table public.invitaciones
      add constraint invitaciones_estado_check check (estado in ('activa', 'expirada', 'borrada'));
  end if;

  -- El slug va en la URL: minúsculas, números y guiones.
  if not exists (select 1 from pg_constraint where conname = 'invitaciones_slug_formato_check') then
    alter table public.invitaciones
      add constraint invitaciones_slug_formato_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
  end if;

  if not exists (select 1 from pg_constraint where conname = 'invitaciones_datos_extra_objeto_check') then
    alter table public.invitaciones
      add constraint invitaciones_datos_extra_objeto_check check (jsonb_typeof(datos_extra) = 'object');
  end if;
end $$;

comment on table public.invitaciones is
  'Invitaciones de clientes. URL pública: /<diseno>/<slug>. Estados: activa -> expirada -> borrada (ver expirar_invitaciones()).';

-- ─── 2. Índices ─────────────────────────────────────────────────────────────
-- (diseno, slug) ya tiene índice único por la restricción de arriba.

create index if not exists invitaciones_estado_idx           on public.invitaciones (estado);
create index if not exists invitaciones_fecha_expiracion_idx on public.invitaciones (fecha_expiracion);
create index if not exists invitaciones_expirada_en_idx      on public.invitaciones (expirada_en);

-- ─── 3. Triggers ────────────────────────────────────────────────────────────

-- updated_at en cada UPDATE. Función genérica: sirve para otras tablas.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists invitaciones_set_updated_at on public.invitaciones;
create trigger invitaciones_set_updated_at
  before update on public.invitaciones
  for each row execute function public.set_updated_at();

-- Campos derivados:
-- - fecha_expiracion: fecha_evento + 3 días si viene vacía. Si se cambia la
--   fecha del evento y la expiración era la automática, se recalcula; si se
--   había fijado a mano, se respeta.
-- - expirada_en: se marca al pasar a 'expirada' y se limpia al reactivar.
create or replace function public.invitaciones_derivados()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    if new.fecha_expiracion is null then
      new.fecha_expiracion := new.fecha_evento + interval '3 days';
    end if;
    if new.estado = 'expirada' and new.expirada_en is null then
      new.expirada_en := now();
    end if;
    return new;
  end if;

  -- UPDATE
  if new.fecha_expiracion is null then
    new.fecha_expiracion := new.fecha_evento + interval '3 days';
  elsif new.fecha_evento is distinct from old.fecha_evento
        and new.fecha_expiracion is not distinct from old.fecha_expiracion
        and old.fecha_expiracion = old.fecha_evento + interval '3 days' then
    new.fecha_expiracion := new.fecha_evento + interval '3 days';
  end if;

  if new.estado = 'expirada' and old.estado is distinct from 'expirada' then
    new.expirada_en := coalesce(new.expirada_en, now());
  elsif new.estado = 'activa' then
    new.expirada_en := null;
    new.archivada_manual := false;
  end if;

  return new;
end;
$$;

drop trigger if exists invitaciones_derivados on public.invitaciones;
create trigger invitaciones_derivados
  before insert or update on public.invitaciones
  for each row execute function public.invitaciones_derivados();

-- ─── 4. Row Level Security ──────────────────────────────────────────────────
-- El público (rol anon, sin login) solo lee activas y expiradas; nunca
-- escribe. Los usuarios autenticados (el panel, con Supabase Auth) leen todo
-- y escriben. La service role key salta RLS por diseño de Supabase.

alter table public.invitaciones enable row level security;

drop policy if exists "Publico lee invitaciones activas"   on public.invitaciones;
drop policy if exists "Publico lee invitaciones expiradas" on public.invitaciones;
drop policy if exists "Autenticados leen todas"            on public.invitaciones;
drop policy if exists "Autenticados insertan"              on public.invitaciones;
drop policy if exists "Autenticados actualizan"            on public.invitaciones;
drop policy if exists "Autenticados borran"                on public.invitaciones;

-- A) Lectura pública de activas
create policy "Publico lee invitaciones activas"
  on public.invitaciones for select
  to anon
  using (estado = 'activa');

-- B) Lectura pública de expiradas (para mostrar "ya no disponible").
-- C) Las 'borrada' no cumplen ninguna política de anon: invisibles.
create policy "Publico lee invitaciones expiradas"
  on public.invitaciones for select
  to anon
  using (estado = 'expirada');

-- E) Lectura completa para autenticados
create policy "Autenticados leen todas"
  on public.invitaciones for select
  to authenticated
  using (true);

-- D) Escritura solo autenticada. `to authenticated` equivale a
-- auth.role() = 'authenticated' y además deja fuera al rol anon desde el
-- planificador.
create policy "Autenticados insertan"
  on public.invitaciones for insert
  to authenticated
  with check (true);

create policy "Autenticados actualizan"
  on public.invitaciones for update
  to authenticated
  using (true)
  with check (true);

create policy "Autenticados borran"
  on public.invitaciones for delete
  to authenticated
  using (true);

-- Permisos de tabla explícitos (Supabase ya los da por defecto; así no
-- dependemos de eso). anon solo SELECT: aunque alguien quitara RLS por error,
-- el público seguiría sin poder escribir.
revoke all on public.invitaciones from anon;
grant select on public.invitaciones to anon;
grant select, insert, update, delete on public.invitaciones to authenticated;

-- ─── 5. Expiración automática ───────────────────────────────────────────────
-- 1) activa  -> expirada  cuando fecha_expiracion ya pasó.
-- 2) expirada -> borrada  cuando lleva más de 30 días expirada (expirada_en).
-- Una fila que expira en esta misma corrida recibe expirada_en = now(), así
-- que nunca pasa de activa a borrada de un salto.
-- 'borrada' es un borrado lógico: la fila se queda (para historial) y el
-- público deja de verla. Los archivos de Storage se limpian aparte.
--
-- Uso manual:  select * from public.expirar_invitaciones();
-- Más adelante se programará con pg_cron.

create or replace function public.expirar_invitaciones()
returns table (expiradas integer, borradas integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  n_expiradas integer;
  n_borradas  integer;
begin
  update public.invitaciones
     set estado = 'expirada'
   where estado = 'activa'
     and fecha_expiracion is not null
     and fecha_expiracion < now();
  get diagnostics n_expiradas = row_count;

  update public.invitaciones
     set estado = 'borrada'
   where estado = 'expirada'
     and expirada_en is not null
     and expirada_en < now() - interval '30 days';
  get diagnostics n_borradas = row_count;

  return query select n_expiradas, n_borradas;
end;
$$;

comment on function public.expirar_invitaciones() is
  'Marca como expiradas las activas vencidas y como borradas las expiradas hace más de 30 días. Devuelve cuántas cambió de cada tipo.';

-- Es SECURITY DEFINER (salta RLS), así que el público no debe poder llamarla
-- por la API (/rest/v1/rpc/expirar_invitaciones).
revoke execute on function public.expirar_invitaciones() from public;
revoke execute on function public.expirar_invitaciones() from anon;
grant execute on function public.expirar_invitaciones() to authenticated;

-- ─── 6. Usuarios del panel ──────────────────────────────────────────────────
-- No hay tabla de administradores: el login del panel usará Supabase Auth
-- (auth.users). OJO: cualquier usuario autenticado puede escribir, así que en
-- Authentication -> Sign In / Providers hay que DESACTIVAR "Allow new users
-- to sign up" y crear a mano solo las cuentas del negocio (ver README).

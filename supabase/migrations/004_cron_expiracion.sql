-- 004 · Expiración automática diaria con pg_cron
--
-- Programa public.expirar_invitaciones() (creada en 001) para que corra sola
-- todos los días a las 10:00 UTC = 5:00 a.m. en Lima (Perú es UTC-5 todo el
-- año, sin horario de verano). Cada corrida:
--   1) pasa a 'expirada' las activas cuya fecha_expiracion ya pasó;
--   2) pasa a 'borrada' las expiradas hace más de 30 días (expirada_en).
--
-- Idempotente: se puede correr más de una vez sin duplicar el job.
-- Correr en el SQL Editor de Supabase (ver supabase/README.md).
--
-- OJO: en la primera corrida del cron, toda invitación activa con la fecha de
-- expiración vencida pasa a 'expirada'. Si alguna debe seguir visible, antes
-- cámbiale la fecha de expiración desde el panel (/admin → Editar).

-- ─── 1. Extensión ───────────────────────────────────────────────────────────
-- Forma recomendada por Supabase: pg_cron va en el esquema pg_catalog (sus
-- tablas y funciones quedan igual en el esquema `cron`). Equivale a activarla
-- desde Dashboard → Database → Extensions → pg_cron (o Integrations → Cron).
create extension if not exists pg_cron with schema pg_catalog;

grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

-- ─── 2. Permiso de ejecución ────────────────────────────────────────────────
-- Un job de pg_cron corre con el rol que lo programó (columna cron.job.username).
-- Desde el SQL Editor de Supabase ese rol es `postgres`, que además es el dueño
-- de la función (la creó la 001), así que ya podía ejecutarla. El grant es por
-- robustez: deja escrito el permiso que el cron necesita. La 001 le quitó el
-- permiso a public y anon; esto no los toca.
grant execute on function public.expirar_invitaciones() to postgres;

-- ─── 3. Job diario ──────────────────────────────────────────────────────────
-- Si ya existe un job con este nombre se borra antes de crearlo de nuevo, así
-- volver a correr la migración no lo duplica (y aplica cambios de horario).
do $do$
begin
  if exists (select 1 from cron.job where jobname = 'expirar-invitaciones') then
    perform cron.unschedule('expirar-invitaciones');
  end if;
end
$do$;

select cron.schedule(
  'expirar-invitaciones',
  '0 10 * * *',
  $$ select * from public.expirar_invitaciones(); $$
);

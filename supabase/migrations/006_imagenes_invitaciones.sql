-- ═══════════════════════════════════════════════════════════════════════════
-- 006_imagenes_invitaciones.sql
-- Etapa 5B, paso 1 (26 dic 2026): imágenes personalizables de las
-- invitaciones "de imágenes" (Conejito, Chocolatada) desde el panel.
--
--   1. Bucket público `invitaciones` (Storage): las versiones de cada imagen.
--   2. Tabla `invitacion_imagenes`: qué imagen personalizada tiene cada
--      invitación en cada espacio (rol). Sin fila = la imagen del código
--      (public/), así que esta migración NO cambia ninguna invitación.
--
-- Requiere 001_invitaciones.sql. Se corre en el SQL Editor de Supabase.
-- Idempotente: se puede volver a correr sin romper nada.
--
-- Escritura: SOLO el servidor, con la service role key (que salta RLS). Ni
-- anon ni authenticated tienen políticas de escritura, ni en la tabla ni en
-- el bucket: aunque alguien consiga una sesión del panel, no puede escribir
-- directo desde el navegador; todo pasa por los endpoints /api/admin, que
-- validan sesión, rol, tipo, tamaño y dimensiones.
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── 1. Bucket `invitaciones` ───────────────────────────────────────────────
-- Público: los archivos se leen por su URL pública
--   https://<proyecto>.supabase.co/storage/v1/object/public/invitaciones/<path>
-- sin login y sin ninguna política (las URL públicas no pasan por RLS).
-- A propósito NO se crea una política SELECT sobre storage.objects: no hace
-- falta para las URL públicas y, si existiera, permitiría a anon LISTAR el
-- contenido del bucket por la API.
--
-- Paths (los arma el servidor): <diseno>/<slug>/<rol>-<hash>.<ext>. Cada
-- versión es un archivo nuevo e inmutable (nunca se sobrescribe), así no hay
-- caché vieja en navegadores ni en el CDN.
--
-- Límites:
--   - 10 MB por archivo. El navegador sube el ORIGINAL con una URL firmada
--     (para no chocar con el límite de ~4,5 MB por pedido de Vercel) y el
--     servidor lo valida y guarda la versión WebP optimizada. Los PNG más
--     pesados de hoy rondan 2,6 MB a 1080x1920: 10 MB deja margen sin
--     aceptar cualquier cosa.
--   - Solo PNG, JPEG y WebP. El QR también es una imagen (se guarda como WebP
--     sin pérdida). Sin video por ahora (decisión del 26 dic 2026); al
--     habilitarlo, agregar 'video/mp4' aquí y subir el límite.
--   - Sin HEIC/GIF/SVG: el SVG puede llevar scripts y HEIC/GIF no aportan
--     nada para estas imágenes.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'invitaciones',
  'invitaciones',
  true,
  10485760,                                   -- 10 MB
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- (Sin políticas en storage.objects para este bucket: solo service_role
-- escribe. Ver la verificación al final del archivo.)

-- ─── 2. Tabla `invitacion_imagenes` ─────────────────────────────────────────

create table if not exists public.invitacion_imagenes (
  id             uuid primary key default gen_random_uuid(),
  -- Al eliminar definitivamente una invitación (DELETE real del panel), sus
  -- filas de imágenes se van con ella. Los ARCHIVOS de Storage no: los borra
  -- el servidor aparte (la base no puede borrar objetos de Storage).
  invitacion_id  uuid not null references public.invitaciones (id) on delete cascade,
  -- Espacio de la invitación, definido en el código por diseño (p. ej.
  -- 'seccion-3', 'qr-yape'). La base no conoce la lista: la valida el
  -- servidor contra el catálogo de slots del código.
  rol            text not null,
  -- Path dentro del bucket `invitaciones` de la versión actual.
  path           text not null,
  -- Dimensiones y peso de la versión actual (los exige y mide el servidor).
  ancho          integer not null,
  alto           integer not null,
  bytes          bigint  not null,
  -- Versión anterior, para "Volver a la anterior". null si no hay.
  path_anterior  text,
  subida_en      timestamptz not null default now()
);

-- Restricciones con nombre, agregadas aparte para poder correr la migración
-- otra vez sin error ("already exists").
do $$
begin
  -- Una fila por invitación y rol: reemplazar = actualizar esa fila.
  if not exists (select 1 from pg_constraint where conname = 'invitacion_imagenes_invitacion_rol_key') then
    alter table public.invitacion_imagenes
      add constraint invitacion_imagenes_invitacion_rol_key unique (invitacion_id, rol);
  end if;

  -- Mismo formato que los slugs: minúsculas, números y guiones.
  if not exists (select 1 from pg_constraint where conname = 'invitacion_imagenes_rol_formato_check') then
    alter table public.invitacion_imagenes
      add constraint invitacion_imagenes_rol_formato_check check (rol ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
  end if;

  -- Paths relativos al bucket, sin "/" inicial, sin ".." y sin barras dobles.
  if not exists (select 1 from pg_constraint where conname = 'invitacion_imagenes_path_formato_check') then
    alter table public.invitacion_imagenes
      add constraint invitacion_imagenes_path_formato_check check (
        path ~ '^[a-z0-9][a-z0-9._-]*(/[a-z0-9][a-z0-9._-]*)+$'
        and path not like '%..%'
        and (path_anterior is null or (
          path_anterior ~ '^[a-z0-9][a-z0-9._-]*(/[a-z0-9][a-z0-9._-]*)+$'
          and path_anterior not like '%..%'
          and path_anterior <> path
        ))
      );
  end if;

  if not exists (select 1 from pg_constraint where conname = 'invitacion_imagenes_medidas_check') then
    alter table public.invitacion_imagenes
      add constraint invitacion_imagenes_medidas_check check (ancho > 0 and alto > 0 and bytes > 0);
  end if;
end $$;

comment on table public.invitacion_imagenes is
  'Imagen personalizada de cada invitación por rol (bucket Storage `invitaciones`). Sin fila: la imagen del código (public/). Solo escribe el servidor (service_role).';

-- ─── 3. Índices ─────────────────────────────────────────────────────────────
-- Búsqueda por invitacion_id: la cubre el índice único de
-- invitacion_imagenes_invitacion_rol_key, que empieza por invitacion_id
-- (Postgres lo usa para filtrar solo por esa columna). Un índice aparte sobre
-- invitacion_id sería un duplicado que solo hace más lentas las escrituras.

-- ─── 4. Row Level Security ──────────────────────────────────────────────────

alter table public.invitacion_imagenes enable row level security;

drop policy if exists "Publico lee imagenes de invitaciones visibles" on public.invitacion_imagenes;
drop policy if exists "Autenticados leen todas las imagenes"        on public.invitacion_imagenes;

-- Lectura pública SOLO de las imágenes de invitaciones 'activa' o 'expirada'.
-- Cómo se resuelve el "join": con un EXISTS sobre `invitaciones`. Esa
-- subconsulta corre con los permisos de quien consulta (anon), así que
-- además pasa por las políticas de anon en `invitaciones`, que ya ocultan las
-- 'borrada'. El filtro de estado explícito queda igual, por si esas
-- políticas cambian algún día. No hay recursión: son tablas distintas, y la
-- búsqueda va por la clave primaria de `invitaciones`.
create policy "Publico lee imagenes de invitaciones visibles"
  on public.invitacion_imagenes for select
  to anon
  using (
    exists (
      select 1
        from public.invitaciones i
       where i.id = invitacion_imagenes.invitacion_id
         and i.estado in ('activa', 'expirada')
    )
  );

-- El panel (sesión de Supabase Auth) ve todas, también las de borradas, para
-- mostrar los slots. Solo lectura: escribe el servidor con service_role.
create policy "Autenticados leen todas las imagenes"
  on public.invitacion_imagenes for select
  to authenticated
  using (true);

-- Sin políticas de INSERT/UPDATE/DELETE: con RLS activado, anon y
-- authenticated no pueden escribir. Y además, sin permiso de tabla (abajo):
-- aunque alguien quitara RLS por error, seguirían sin poder escribir.
revoke all on public.invitacion_imagenes from anon, authenticated;
grant select on public.invitacion_imagenes to anon, authenticated;
grant select, insert, update, delete on public.invitacion_imagenes to service_role;

-- ─── 5. Verificación (correr aparte después de la migración) ────────────────
-- a) El bucket quedó público y con sus límites:
--      select id, public, file_size_limit, allowed_mime_types
--        from storage.buckets where id = 'invitaciones';
--
-- b) Ninguna política de storage.objects deja escribir a anon/authenticated
--    en este bucket. Las de wedding-photos tienen que nombrar su bucket
--    ('wedding-photos'); si aparece una de INSERT/UPDATE/DELETE para anon o
--    public SIN filtro de bucket_id, también alcanzaría a `invitaciones`:
--      select policyname, cmd, roles, qual, with_check
--        from pg_policies
--       where schemaname = 'storage' and tablename = 'objects';
--
-- c) La tabla y sus políticas:
--      select policyname, cmd, roles from pg_policies
--       where tablename = 'invitacion_imagenes';

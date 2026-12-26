-- Imágenes de PRUEBA para /conejito/prueba (etapa 5B, paso 4 — 26 dic 2026).
-- NO es una migración: correr a mano en el SQL Editor solo para probar.
--
-- Requiere:
--   1. 006_imagenes_invitaciones.sql (bucket `invitaciones` y la tabla).
--   2. La fila conejito/prueba: supabase/pruebas/conejito_prueba.sql
--      (al 26 dic 2026 NO existe en el proyecto: correr ese archivo primero).
--   3. Haber subido al bucket `invitaciones`, desde el dashboard (Storage),
--      el archivo  conejito/prueba/seccion-1-prueba.png
--      Sirve cualquier PNG de 1080x1920; por ejemplo una copia de
--      public/babyshower/conejito-demo/photos/conejito6.png renombrada a
--      seccion-1-prueba.png ("Te esperamos" en lugar de la portada: se nota).
--
-- Qué hace:
--   - seccion-1 → el archivo subido: la sección 1 de /conejito/prueba muestra
--     esa imagen en vez de conejito1.png.
--   - seccion-2 → un archivo que NO existe en el bucket (a propósito): prueba
--     el respaldo del navegador. La sección 2 tiene que verse normal
--     (conejito2.png), nunca rota.
--   Las demás secciones no tienen fila: siguen con las imágenes de public/.
--
-- ancho/alto/bytes son informativos (el panel los medirá al subir; aquí no se
-- validan contra el archivo). Los de seccion-1 son los de conejito6.png.
--
-- Idempotente: on conflict actualiza la fila del mismo rol.

insert into public.invitacion_imagenes (invitacion_id, rol, path, ancho, alto, bytes)
select i.id, v.rol, v.path, v.ancho, v.alto, v.bytes
  from public.invitaciones i
 cross join (values
   ('seccion-1', 'conejito/prueba/seccion-1-prueba.png', 1080, 1920, 2171729),
   ('seccion-2', 'conejito/prueba/no-existe-respaldo.png', 1080, 1920, 1)
 ) as v(rol, path, ancho, alto, bytes)
 where i.diseno = 'conejito' and i.slug = 'prueba'
on conflict (invitacion_id, rol) do update
  set path = excluded.path,
      ancho = excluded.ancho,
      alto = excluded.alto,
      bytes = excluded.bytes,
      subida_en = now();

-- Ver lo registrado (si da 0 filas, falta la fila conejito/prueba):
--   select i.slug, i.estado, m.rol, m.path, m.subida_en
--     from public.invitacion_imagenes m
--     join public.invitaciones i on i.id = m.invitacion_id
--    where i.diseno = 'conejito' and i.slug = 'prueba'
--    order by m.rol;
--
-- Volver a "todo respaldo" (borra solo las filas; el archivo del bucket se
-- borra aparte desde Storage):
--   delete from public.invitacion_imagenes
--    where invitacion_id = (select id from public.invitaciones
--                            where diseno = 'conejito' and slug = 'prueba');

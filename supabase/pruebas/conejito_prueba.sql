-- Fila de PRUEBA para /conejito/prueba (piloto de la etapa 5A, 26 dic 2026).
-- Datos 100 % ficticios: no corresponde a ningún cliente.
-- NO es una migración: correr a mano en el SQL Editor solo para probar.
--
-- Requiere 003_disenos_chocolatada_conejito.sql (CHECK que acepta 'conejito').
-- Idempotente: si la fila ya existe no hace nada (para recargarla, borrarla
-- primero con el DELETE del final).
--
-- Cada valor es distinto del respaldo (DATOS_DEMO del código) para que se note
-- en la página qué sale de la base:
--   respaldo: WhatsApp 51993092110, Yape 993092110, Maps -11.489474,-77.206253,
--             evento 19 dic 2026 7:30 p.m., mensaje "¡Hola, Mei! ..."
--   la fila:  WhatsApp 51900000001, Yape 900000001, Maps Plaza de Armas de Lima,
--             evento 14 feb 2027 4:00 p.m., mensaje "Hola, este es un mensaje de prueba..."

insert into public.invitaciones (
  slug, diseno, fecha_evento,
  nombre_1, titulo, fecha_texto, hora_texto,
  lugar_nombre, lugar_direccion, lugar_lat, lugar_lng,
  whatsapp, mensaje_whatsapp, rsvp_fecha_limite, datos_extra
)
values (
  'prueba', 'conejito', '2027-02-14 16:00:00-05',
  'Bebé de Prueba', 'Baby Shower de Prueba', '14 de febrero', '4:00 p.m.',
  'Plaza de Armas', 'Plaza de Armas - Lima', -12.045833, -77.030278,
  '51900000001',
  E'Hola, este es un mensaje de prueba.\nSegunda línea del mensaje.',
  '10 de febrero',
  '{"yape": "900000001", "cuenta_bancaria": "000-0000000000-0-01", "cci": "000-000-000000000000-01"}'::jsonb
)
on conflict (diseno, slug) do nothing;

-- Ver la fila:
--   select slug, diseno, estado, fecha_evento, whatsapp, datos_extra
--   from public.invitaciones where diseno = 'conejito' and slug = 'prueba';
--
-- Borrarla al terminar (también se puede desde el panel: Borrar → Eliminar definitivamente):
--   delete from public.invitaciones where diseno = 'conejito' and slug = 'prueba';

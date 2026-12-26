-- ═══════════════════════════════════════════════════════════════════════════
-- 005_seed_chocolatada_conejito.sql
-- Vuelca a la tabla `invitaciones` las dos invitaciones de cliente de
-- diciembre 2026, con los datos tal cual están hoy en el código (26 dic 2026):
--   · conejito/kai-ming          (etapa 5A, paso 4)
--   · chocolatada/fam-barrientos (etapa 5A, paso 5)
--
-- Requiere 001_invitaciones.sql y 003_disenos_chocolatada_conejito.sql (sin
-- la 003, el CHECK de `diseno` rechaza 'conejito' y 'chocolatada').
--
-- Idempotente: si la fila (diseno, slug) ya existe, no la toca. Para
-- recargar una, borrarla antes desde el panel o el Table Editor.
--
-- Emojis: los mensajes de WhatsApp los llevan por pedido expreso del usuario
-- (excepción documentada en CLAUDE.md), pero el archivo no tiene ninguno
-- escrito: van como escapes \U de las cadenas E'...' de Postgres (8 dígitos
-- hex), que el servidor convierte al carácter al insertar.
--
-- Horas en Perú (UTC-5). fecha_expiracion se deja vacía: el trigger la
-- calcula como fecha_evento + 3 días. Las dos fechas ya pasaron, así que la
-- próxima corrida de expirar_invitaciones() las pasa a 'expirada' (es la
-- expiración natural acordada; el estado todavía no controla la visibilidad
-- del sitio, que sigue en lib/invitaciones.ts).
-- ═══════════════════════════════════════════════════════════════════════════

insert into public.invitaciones (
  slug, diseno, fecha_evento,
  nombre_1, nombre_2, titulo, fecha_texto, hora_texto,
  lugar_nombre, lugar_direccion, lugar_lat, lugar_lng,
  whatsapp, mensaje_whatsapp, rsvp_fecha_limite, datos_extra
)
values

-- ─── Conejito · /conejito/kai-ming ──────────────────────────────────────────
-- Fuente: CLIENTES["kai-ming"], EVENTO_ISO, MAPS_URL y MENSAJE_RSVP en
-- app/components/conejito/datosConejito.ts; metadata de
-- app/conejito/kai-ming/page.tsx; textos alternativos de las secciones 3 y 5
-- en InvitationConejito.tsx (fecha, hora, lugar y fecha límite están
-- dibujados en las imágenes). En el código no figura una dirección escrita:
-- solo las coordenadas del enlace de Maps, por eso lugar_direccion va null.
--
-- datos_extra.maps_url es EXACTAMENTE MAPS_URL (conejitoDesdeDb lo prefiere a
-- lat/lng). cuenta_bancaria en null A PROPÓSITO = sin cuenta bancaria
-- (equivale a `cuenta: null` del código). El QR sigue saliendo del código.
--
-- Mensaje: \U0001F970 cara con corazones · \U0001F499 corazón azul ·
--          \U0001F37C biberón · \U00002728 destellos.
(
  'kai-ming', 'conejito', '2026-12-19 19:30:00-05',
  'Kai Ming', null, 'Baby Shower de Kai Ming', '19 de diciembre', '7:30 p.m.',
  'La casa del Maestro', null, -11.489474, -77.206253,
  '51992841590',
  E'¡Hola, Mei! \U0001F970\n'
  'Muchas gracias por la invitación.\n'
  '¡Claro que estaré presente para acompañarte en este momento tan especial! \U0001F499\n'
  'Te deseo muchísimas felicidades en esta hermosa etapa que comienzas junto a Kai Ming.\n'
  '¡Que venga llena de mucho amor, alegría y bendiciones! \U0001F37C\U00002728',
  '17 de diciembre',
  $json${
    "maps_url": "https://www.google.com/maps/search/?api=1&query=-11.489474,-77.206253",
    "yape": "992841590",
    "cuenta_bancaria": null,
    "cci": null,
    "mama": "Mei",
    "qr_src": "/babyshower/conejito/kai-ming/qr-yape.png",
    "ruta": "/conejito/kai-ming"
  }$json$::jsonb
),

-- ─── Chocolatada · /chocolatada/fam-barrientos ──────────────────────────────
-- Fuente: app/chocolatada/fam-barrientos/page.tsx (evento, WhatsApp, mensaje,
-- props), VENUE_FAM_BARRIENTOS en lib/venue.ts (dirección, coordenadas y
-- enlaces de Maps) y los textos alternativos de InvitationChocolatada.tsx
-- (día de la semana). El código no tiene fecha límite de confirmación:
-- rsvp_fecha_limite va null.
--
-- OJO: seccion-3.png dice "Av. Las Palmeras 156", pero la ficha de Google
-- Maps que pasó el cliente es del 161 (pendiente de confirmar con él). Aquí
-- va el 161, que es lo que dice lib/venue.ts.
--
-- datos_extra.maps_url es la ficha exacta de Maps ("Ver en maps") y
-- directions_url el enlace de "¿Cómo llegar?", los dos copiados de venue.ts.
--
-- Mensaje: \U00002764\U0000FE0F corazón rojo · \U0001F385 Papá Noel ·
--          \U0001F36B chocolate.
(
  'fam-barrientos', 'chocolatada', '2026-12-20 10:00:00-05',
  'Fam. Barrientos', null, 'Chocolatada — Fam. Barrientos', 'domingo 20 de diciembre', '10:00 a.m.',
  'Av. Las Palmeras 161', 'Av. Las Palmeras 161 - Huaral', -11.5019398, -77.2323639,
  '51944998345',
  E'¡Hola Tía! \U00002764\U0000FE0F Gracias por la invitación. Con mucho gusto estaré presente en nuestra chocolatada familiar. ¡Nos vemos! \U0001F385\U0001F36B',
  null,
  $json${
    "maps_url": "https://www.google.com/maps/place/Av.+Las+Palmeras+161,+Huaral+15202/@-11.5019345,-77.2349388,17z/data=!3m1!4b1!4m6!3m5!1s0x91068a31c93479c3:0x474829f8a1acab3c!8m2!3d-11.5019398!4d-77.2323639!16s%2Fg%2F11h_469t8n",
    "directions_url": "https://www.google.com/maps/dir/?api=1&destination=-11.5019398,-77.2323639",
    "familia": ["Fam.", "Barrientos"],
    "photos_path": "/chocolatada/fam-barrientos",
    "music_src": "/chocolatada/fam-barrientos/audio.mp3",
    "intro_boton_top": "52%",
    "recuerdos_href": "/chocolatada/fam-barrientos/recuerdos",
    "ruta": "/chocolatada/fam-barrientos"
  }$json$::jsonb
)

on conflict (diseno, slug) do nothing;

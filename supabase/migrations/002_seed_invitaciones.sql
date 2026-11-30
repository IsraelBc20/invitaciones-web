-- ═══════════════════════════════════════════════════════════════════════════
-- 002_seed_invitaciones.sql
-- Vuelca a la tabla `invitaciones` las invitaciones de cliente que hoy viven
-- en el código, con los datos tal cual aparecen en los componentes (29 nov
-- 2026). Requiere 001_invitaciones.sql.
--
-- Idempotente: si la fila (diseno, slug) ya existe, no la toca. Para
-- recargar una, borrarla antes desde el panel o el Table Editor.
--
-- Mensajes de WhatsApp: el componente arma el texto final con lo que escribe
-- el invitado. Aquí se guarda la plantilla, con estos marcadores:
--   {nombre}    nombre del invitado
--   {personas}  "asistirá 1 persona" / "asistiremos N personas"
--   {linea}     línea opcional para los novios (solo Chosas)
-- La variante de "no asistiré" va en datos_extra.mensaje_no_asiste.
--
-- Horas en Perú (UTC-5). fecha_expiracion se deja vacía: el trigger la
-- calcula como fecha_evento + 3 días.
-- ═══════════════════════════════════════════════════════════════════════════

insert into public.invitaciones (
  slug, diseno, fecha_evento,
  nombre_1, nombre_2, titulo, fecha_texto, hora_texto,
  lugar_nombre, lugar_direccion, lugar_lat, lugar_lng,
  whatsapp, mensaje_whatsapp, rsvp_fecha_limite, datos_extra
)
values

-- ─── Qori · /qori/israel-y-marisol ──────────────────────────────────────────
-- Fuente: app/components/qori/InvitationQori.tsx y su page.tsx. El local es
-- VENUE_CUSCO (lib/venue.ts), default del diseño: la página no pasa `venue`.
(
  'israel-y-marisol', 'qori', '2026-09-12 16:00:00-05',
  'Israel', 'Marisol', 'Israel & Marisol', '12 de septiembre', '4:00 PM',
  'Plaza de Armas del Cusco', 'Centro Histórico · Cusco, Perú', -13.516667, -71.978889,
  '51993092110',
  'Hola, confirmo mi asistencia a la boda de Israel y Marisol. Mi nombre es {nombre} y {personas}.',
  '1 de septiembre',
  $json${
    "fecha_portada": "Septiembre 12, 2026",
    "nombres_prosa": "Israel y Marisol",
    "mensaje_no_asiste": "Hola, lamentablemente no podré asistir a la boda de Israel y Marisol. Mi nombre es {nombre}.",
    "max_personas": 10,
    "itinerario": [
      { "num": "I",   "hora": "4:00 PM",  "titulo": "La ceremonia civil", "nota": "Por favor, llega unos minutos antes." },
      { "num": "II",  "hora": "5:00 PM",  "titulo": "Brindis y fotos",    "nota": "Una copa y un recuerdo para siempre." },
      { "num": "III", "hora": "6:30 PM",  "titulo": "La cena",            "nota": "Una mesa compartida bajo el cielo cusqueño." },
      { "num": "IV",  "hora": "8:30 PM",  "titulo": "El primer baile",    "nota": "Primero el nuestro, luego la pista es tuya." },
      { "num": "V",   "hora": "11:00 PM", "titulo": "Hasta pronto",       "nota": "Un último abrazo y nos vemos en el camino." }
    ],
    "vestimenta": [
      { "color": "#8B1A1A", "nombre": "Rojo imperial" },
      { "color": "#C9A84C", "nombre": "Oro andino" },
      { "color": "#2C4A1E", "nombre": "Verde coca" },
      { "color": "#6B3A1F", "nombre": "Tierra" },
      { "color": "#F5E6C8", "nombre": "Crema" }
    ],
    "photos_path": "/qori/israel-y-marisol/photos",
    "music_src": "/qori-demo/music.mp3",
    "galeria_href": "/qori/israel-y-marisol/galeria"
  }$json$::jsonb
),

-- ─── Chosas · /chosas/israel-y-marisol ──────────────────────────────────────
-- Fuente: app/components/chosas/InvitationChosas.tsx y su page.tsx. Sin
-- `demo`, el local es VENUE_REAL (Huaral): la tarjeta muestra calle y ciudad.
(
  'israel-y-marisol', 'chosas', '2026-09-12 16:00:00-05',
  'Israel', 'Marisol', 'Israel & Marisol', 'sábado, 12 de septiembre de 2026', '4:00 PM',
  'Av. Circunvalación Norte 402', 'Av. Circunvalación Norte 402, Huaral', -11.489522, -77.206264,
  '51993092110',
  'Hola, confirmo asistencia a la boda de Israel y Marisol. Soy {nombre}, {personas}. Mi línea para los novios: {linea}',
  '1 de septiembre de 2026',
  $json${
    "fecha_corta": "12 de septiembre",
    "ciudad": "Huaral",
    "nombres_prosa": "Israel y Marisol",
    "mensaje_no_asiste": "Hola, lamentablemente no podré asistir a la boda de Israel y Marisol. Soy {nombre}.",
    "nota_mensaje": "La frase \"Mi línea para los novios: {linea}\" solo se agrega si el invitado escribe algo.",
    "max_personas": 10,
    "revista": "Chosas",
    "numero": "Especial Boda · 2026",
    "cita": "Éramos el plan B del otro, hasta que nos dimos cuenta de que éramos el plan A.",
    "programa": [
      { "hora": "4:00 PM",  "titulo": "La ceremonia civil", "nota": "Por favor, llega unos minutos antes." },
      { "hora": "5:00 PM",  "titulo": "Brindis y fotos",    "nota": "Un momento para brindar y recordar." },
      { "hora": "6:30 PM",  "titulo": "La cena",            "nota": "Una mesa larga, buena comida y algún discurso corto." },
      { "hora": "8:30 PM",  "titulo": "El primer baile",    "nota": "Primero el nuestro, y luego la pista es tuya." },
      { "hora": "11:00 PM", "titulo": "Hasta pronto",       "nota": "Un último baile y nos vemos en el camino." }
    ],
    "photos_path": "/chosas/israel-y-marisol/photos",
    "music_src": "/chosas-demo/music.mp3",
    "galeria_href": "/chosas/israel-y-marisol/galeria"
  }$json$::jsonb
),

-- ─── K-Pop Guerreras · /cumpleanos/kpop-guerreras/emilia ────────────────────
-- Fuente: FESTEJADA_CLIENTE, PROGRAMA_CLIENTE, WA_CLIENTE y waConfirm en
-- app/components/kpop-guerreras/InvitationKpop.tsx; VENUE_EMILIA en
-- lib/venue.ts. El evento ya pasó: al correr expirar_invitaciones() quedará
-- 'expirada', que es lo esperado.
(
  'emilia', 'kpop-guerreras', '2026-11-27 16:00:00-05',
  'Emilia', null, 'Emilia', 'Viernes 27 de Noviembre de 2026', '4:00 PM',
  'Salón de fiestas', 'Frente al Consultorio Obstétrico Women Care - Huaral', -11.5036841, -77.2145275,
  '51950190463',
  'Hola, quiero confirmar mi asistencia al cumpleaños de Emilia el 27 de noviembre.',
  '26 de noviembre',
  $json${
    "edad": 4,
    "dia_y_mes": "27 de noviembre",
    "programa": [
      { "icono": "PartyPopper", "nombre": "Llegada y bienvenida", "hora": "4:00 PM" },
      { "icono": "Sparkles",    "nombre": "Caritas pintadas",     "hora": "4:15 PM" },
      { "icono": "Music2",      "nombre": "Inicio del show",      "hora": "4:30 PM" },
      { "icono": "Gamepad2",    "nombre": "Juegos y actividades", "hora": "5:30 PM" },
      { "icono": "Cake",        "nombre": "Torta y sorpresitas",  "hora": "6:00 PM" }
    ],
    "photos_path": "/kpop-guerreras/emilia/photos",
    "music_src": "/kpop-guerreras/emilia/photos/huntrix.mp3",
    "ruta": "/cumpleanos/kpop-guerreras/emilia"
  }$json$::jsonb
)

on conflict (diseno, slug) do nothing;

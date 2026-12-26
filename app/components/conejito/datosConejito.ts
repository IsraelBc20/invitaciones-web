// Datos de texto del diseño Conejito (demo y clientes), separados del
// componente para que también los pueda usar el servidor (page.tsx).
//
// Etapa 5A (26 dic 2026): una página puede leer sus datos desde la tabla
// `invitaciones` de Supabase (lib/invitacionDb.ts) y combinarlos con estos con
// `conejitoDesdeDb`: cada campo de la base reemplaza al del código SOLO si
// tiene un valor válido. Sin fila (o si Supabase falla), quedan los del código.
//
// Leen de Supabase /conejito/prueba y /conejito/kai-ming (paso 4, 26 dic
// 2026), con estos datos de respaldo. /conejito (demo) los usa tal cual.

import type { InvitacionDb } from "@/lib/invitacionDb";

/** Imágenes, video y botón del diseño (compartidos por demo y clientes). */
export const PHOTOS = "/babyshower/conejito-demo/photos";

/** Fecha del baby shower: 19 dic 2026, 7:30 p.m. hora Perú. */
const EVENTO_ISO = "2026-12-19T19:30:00-05:00";

// Formato "search" con coordenadas: abre directo en Google Maps (el enlace
// corto maps.app.goo.gl mostraba el diálogo "Abrir con...").
const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=-11.489474,-77.206253";

/**
 * Mensaje prellenado del botón "Confirmar" (sección 5), dirigido a la mamá.
 * Lleva emojis por pedido expreso del usuario (14 dic 2026): es una excepción a
 * la regla del proyecto, como el mensaje de fam-barrientos. Van como códigos
 * Unicode para que el archivo no tenga emojis escritos:
 *   \u{1F970} = cara con corazones · \u{1F499} = corazón azul
 *   \u{1F37C} = biberón · \u2728 = destellos
 * Los \n son saltos de línea; Rsvp lo codifica con encodeURIComponent.
 */
const MENSAJE_RSVP =
  "¡Hola, Mei! \u{1F970}\n" +
  "Muchas gracias por la invitación.\n" +
  "¡Claro que estaré presente para acompañarte en este momento tan especial! \u{1F499}\n" +
  "Te deseo muchísimas felicidades en esta hermosa etapa que comienzas junto a Kai Ming.\n" +
  "¡Que venga llena de mucho amor, alegría y bendiciones! \u{1F37C}\u2728";

export interface DatosInvitacion {
  /** Fecha y hora del evento (ISO con offset): la usa la cuenta regresiva. */
  eventoIso: string;
  /** Enlace del botón "Ver Ubicación". */
  mapsUrl: string;
  /** Mensaje prellenado del botón "Confirmar". */
  mensajeRsvp: string;
  /** WhatsApp del botón "Confirmar": código de país + número, sin "+". */
  whatsapp: string;
  /** Imagen del QR de Yape. */
  qrSrc: string;
  /** Número de Yape (se muestra y se copia tal cual). */
  yape: string;
  /** null = no mostrar la parte de cuenta bancaria. */
  cuenta: { numero: string; cci: string } | null;
}

/** Demo: datos FICTICIOS. */
export const DATOS_DEMO: DatosInvitacion = {
  eventoIso: EVENTO_ISO,
  mapsUrl: MAPS_URL,
  mensajeRsvp: MENSAJE_RSVP,
  whatsapp: "51993092110",
  qrSrc: `${PHOTOS}/qr-yape.png`,
  yape: "993092110",
  cuenta: { numero: "191-1234567890-0-12", cci: "002-191-001234567890-12" },
};

/** Clientes reales, por slug de su ruta (/conejito/<slug>). */
export const CLIENTES: Record<string, DatosInvitacion> = {
  "kai-ming": {
    eventoIso: EVENTO_ISO,
    mapsUrl: MAPS_URL,
    mensajeRsvp: MENSAJE_RSVP,
    whatsapp: "51992841590",
    qrSrc: "/babyshower/conejito/kai-ming/qr-yape.png",
    yape: "992841590",
    cuenta: null,
  },
};

// ─── Datos desde Supabase ────────────────────────────────────────────────────

const texto = (v: unknown): string | null =>
  typeof v === "string" && v.trim() !== "" ? v : null;

function numero(v: unknown): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
}

function whatsappValido(v: unknown): string | null {
  const t = texto(v);
  if (!t) return null;
  const d = t.replace(/[\s\-().+]/g, "");
  return /^\d{8,15}$/.test(d) ? d : null;
}

function fechaValida(v: unknown): string | null {
  const t = texto(v);
  return t && !Number.isNaN(new Date(t).getTime()) ? t : null;
}

function mapsDesde(row: InvitacionDb, extra: Record<string, unknown>): string | null {
  const url = texto(extra.maps_url);
  if (url && /^https:\/\//.test(url)) return url;
  const lat = numero(row.lugar_lat);
  const lng = numero(row.lugar_lng);
  if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

/**
 * Combina la fila de Supabase con los datos del código, campo por campo.
 *
 * | Campo        | De la base                                           |
 * | ------------ | ---------------------------------------------------- |
 * | eventoIso    | `fecha_evento`                                       |
 * | mapsUrl      | `datos_extra.maps_url` (https) o `lugar_lat`/`lng`   |
 * | whatsapp     | `whatsapp` (8 a 15 dígitos)                          |
 * | mensajeRsvp  | `mensaje_whatsapp`                                   |
 * | yape         | `datos_extra.yape`                                   |
 * | cuenta       | `datos_extra.cuenta_bancaria` + `datos_extra.cci`; si |
 * |              | `cuenta_bancaria` es null a propósito, sin cuenta     |
 * | qrSrc        | siempre del código (las imágenes son la etapa 5B)     |
 */
export function conejitoDesdeDb(row: InvitacionDb | null, respaldo: DatosInvitacion): DatosInvitacion {
  if (!row) return respaldo;
  const extra =
    row.datos_extra && typeof row.datos_extra === "object" && !Array.isArray(row.datos_extra)
      ? row.datos_extra
      : {};

  let cuenta = respaldo.cuenta;
  if ("cuenta_bancaria" in extra && extra.cuenta_bancaria === null) {
    cuenta = null;
  } else {
    const numeroCuenta = texto(extra.cuenta_bancaria);
    const cci = texto(extra.cci);
    if (numeroCuenta && cci) cuenta = { numero: numeroCuenta, cci };
  }

  return {
    eventoIso: fechaValida(row.fecha_evento) ?? respaldo.eventoIso,
    mapsUrl: mapsDesde(row, extra) ?? respaldo.mapsUrl,
    whatsapp: whatsappValido(row.whatsapp) ?? respaldo.whatsapp,
    mensajeRsvp: texto(row.mensaje_whatsapp) ?? respaldo.mensajeRsvp,
    qrSrc: respaldo.qrSrc,
    yape: texto(extra.yape) ?? respaldo.yape,
    cuenta,
  };
}

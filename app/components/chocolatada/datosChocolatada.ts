// Datos de texto de una invitación Chocolatada que pueden salir de la tabla
// `invitaciones` de Supabase (etapa 5A, 26 dic 2026). Sin "use client": lo usa
// el servidor (page.tsx), que lee la fila con lib/invitacionDb.ts y la combina
// con los datos del código con `chocolatadaDesdeDb`: cada campo de la base
// reemplaza al del código SOLO si tiene un valor válido. Sin fila (o si
// Supabase falla), quedan los del código.
//
// Hoy lo usa solo /chocolatada/fam-barrientos. La demo /chocolatada no lee la
// base.

import type { InvitacionDb } from "@/lib/invitacionDb";
import type {
  ConfirmarChocolatada,
  EventoChocolatada,
  UbicacionChocolatada,
} from "./InvitationChocolatada";

export interface DatosChocolatada {
  /** Cuenta regresiva (iso) y texto alternativo de la sección 1 (hora). */
  evento: EventoChocolatada;
  /** Botón "Confirmar asistencia". */
  confirmar: ConfirmarChocolatada;
  /** Botones "Ver en maps" y "¿Cómo llegar?". */
  ubicacion: UbicacionChocolatada;
  /** Título de la portada en dos líneas (solo se usa en textos alternativos). */
  familia: [string, string];
}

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

const urlHttps = (v: unknown): string | null => {
  const t = texto(v);
  return t && /^https:\/\//.test(t) ? t : null;
};

/** "lat,lng" de la fila, o null si faltan o están fuera de rango. */
function coordenadas(row: InvitacionDb): string | null {
  const lat = numero(row.lugar_lat);
  const lng = numero(row.lugar_lng);
  if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return `${lat},${lng}`;
}

function familiaValida(v: unknown): [string, string] | null {
  if (!Array.isArray(v) || v.length !== 2) return null;
  const [a, b] = v.map(texto);
  return a && b ? [a, b] : null;
}

/**
 * Combina la fila de Supabase con los datos del código, campo por campo.
 *
 * | Campo                  | De la base                                         |
 * | ---------------------- | -------------------------------------------------- |
 * | evento.iso             | `fecha_evento`                                     |
 * | evento.hora            | `hora_texto`                                       |
 * | confirmar.telefono     | `whatsapp` (8 a 15 dígitos)                        |
 * | confirmar.mensaje      | `mensaje_whatsapp`                                 |
 * | ubicacion.mapsUrl      | `datos_extra.maps_url` (https) o `lugar_lat`/`lng` |
 * | ubicacion.directionsUrl| `datos_extra.directions_url` (https) o lat/lng     |
 * | familia                | `datos_extra.familia` (dos textos)                 |
 *
 * Las imágenes, la música y las rutas siguen saliendo del código (etapa 5B).
 */
export function chocolatadaDesdeDb(row: InvitacionDb | null, respaldo: DatosChocolatada): DatosChocolatada {
  if (!row) return respaldo;
  const extra =
    row.datos_extra && typeof row.datos_extra === "object" && !Array.isArray(row.datos_extra)
      ? row.datos_extra
      : {};
  const coords = coordenadas(row);

  return {
    evento: {
      iso: fechaValida(row.fecha_evento) ?? respaldo.evento.iso,
      hora: texto(row.hora_texto) ?? respaldo.evento.hora,
    },
    confirmar: {
      telefono: whatsappValido(row.whatsapp) ?? respaldo.confirmar.telefono,
      mensaje: texto(row.mensaje_whatsapp) ?? respaldo.confirmar.mensaje,
    },
    ubicacion: {
      mapsUrl:
        urlHttps(extra.maps_url) ??
        (coords ? `https://www.google.com/maps?q=${coords}` : null) ??
        respaldo.ubicacion.mapsUrl,
      directionsUrl:
        urlHttps(extra.directions_url) ??
        (coords ? `https://www.google.com/maps/dir/?api=1&destination=${coords}` : null) ??
        respaldo.ubicacion.directionsUrl,
    },
    familia: familiaValida(extra.familia) ?? respaldo.familia,
  };
}

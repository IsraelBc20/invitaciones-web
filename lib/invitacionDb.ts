// Lectura de una invitación desde la tabla `invitaciones` de Supabase para las
// páginas públicas (etapa 5A: solo datos de texto).
//
// Pensado para llamarse desde el SERVIDOR (page.tsx), con la anon key y sin
// sesión: RLS deja al público leer filas 'activa' y 'expirada' (las 'borrada'
// no se ven y aquí cuentan como "no existe"). La anon key ya es pública, así
// que no se expone nada secreto.
//
// Regla de oro: NUNCA lanza error ni se cuelga. Si falta configuración,
// Supabase no responde, tarda más de TIMEOUT_MS o la fila no existe, devuelve
// null, y la página usa los datos escritos en su código como respaldo. Así una
// caída de Supabase nunca deja a un cliente sin invitación (ni rompe el build).
//
// El `estado` se lee solo como dato: por decisión del 26 dic 2026, la
// visibilidad de las páginas la sigue controlando lib/invitaciones.ts.

import { createClient } from "@supabase/supabase-js";

/** Tope para la consulta completa. Pasado ese tiempo se usa el respaldo. */
export const TIMEOUT_MS = 3000;

/** Columnas de texto (sin ids internos ni fechas de control salvo `estado`). */
const COLUMNAS =
  "slug, diseno, estado, fecha_evento, fecha_expiracion, nombre_1, nombre_2, titulo, fecha_texto, hora_texto, lugar_nombre, lugar_direccion, lugar_lat, lugar_lng, whatsapp, mensaje_whatsapp, rsvp_fecha_limite, datos_extra";

export interface InvitacionDb {
  slug: string;
  diseno: string;
  estado: "activa" | "expirada" | "borrada";
  fecha_evento: string | null;
  fecha_expiracion: string | null;
  nombre_1: string | null;
  nombre_2: string | null;
  titulo: string | null;
  fecha_texto: string | null;
  hora_texto: string | null;
  lugar_nombre: string | null;
  lugar_direccion: string | null;
  /** numeric de Postgres: puede llegar como número o como texto. */
  lugar_lat: number | string | null;
  lugar_lng: number | string | null;
  whatsapp: string | null;
  mensaje_whatsapp: string | null;
  rsvp_fecha_limite: string | null;
  datos_extra: Record<string, unknown> | null;
}

/** fetch con tope de tiempo: aborta la petición a los TIMEOUT_MS. */
export function fetchConTope(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const tope = AbortSignal.timeout(TIMEOUT_MS);
  const signal = init?.signal ? AbortSignal.any([init.signal, tope]) : tope;
  return fetch(input, { ...init, signal });
}

/** Corta una promesa a los `ms` (por si algo no respeta el abort). */
export function conTope<T>(p: PromiseLike<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve(null), ms);
    Promise.resolve(p).then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      () => {
        clearTimeout(t);
        resolve(null);
      }
    );
  });
}

/**
 * Devuelve la fila (diseno, slug) o null si no existe, no es visible para el
 * público o no se pudo leer por cualquier motivo. Nunca lanza.
 */
export async function leerInvitacion(diseno: string, slug: string): Promise<InvitacionDb | null> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      console.warn(`[invitacionDb] Falta la configuración de Supabase; respaldo para ${diseno}/${slug}.`);
      return null;
    }

    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: fetchConTope },
    });

    const consulta = supabase
      .from("invitaciones")
      .select(COLUMNAS)
      .eq("diseno", diseno)
      .eq("slug", slug)
      .maybeSingle();

    // supabase-js reintenta ante fallos de red; el tope general evita que esos
    // reintentos alarguen la espera más allá de lo previsto.
    const r = await conTope(consulta, TIMEOUT_MS + 500);
    if (!r) {
      console.warn(`[invitacionDb] Sin respuesta de Supabase a tiempo; respaldo para ${diseno}/${slug}.`);
      return null;
    }
    if (r.error) {
      console.warn(`[invitacionDb] Error leyendo ${diseno}/${slug}: ${r.error.message}; respaldo.`);
      return null;
    }
    return (r.data as InvitacionDb | null) ?? null;
  } catch (e) {
    console.warn(
      `[invitacionDb] Falló la lectura de ${diseno}/${slug}: ${e instanceof Error ? e.message : String(e)}; respaldo.`
    );
    return null;
  }
}

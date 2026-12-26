// Lectura de las imágenes personalizadas de una invitación (Etapa 5B, paso 4 —
// 26 dic 2026): tabla `invitacion_imagenes` + bucket público `invitaciones`
// (supabase/migrations/006_imagenes_invitaciones.sql).
//
// Igual que leerInvitacion (lib/invitacionDb.ts): se llama desde el SERVIDOR,
// con la anon key y sin sesión, con tope de tiempo, y NUNCA lanza. RLS deja al
// público ver solo las imágenes de invitaciones 'activa' o 'expirada'.
//
// Devuelve un mapa rol → URL pública de Storage SOLO para los slots con fila.
// Ante cualquier fallo (sin configuración, Supabase caído, timeout, error)
// devuelve {}: los componentes usan entonces las imágenes de public/ (paso 3),
// así que una caída nunca deja una invitación sin imágenes.

import { createClient } from "@supabase/supabase-js";
import { conTope, fetchConTope, TIMEOUT_MS } from "@/lib/invitacionDb";
import { ROL_VALIDO, slotDe } from "@/lib/slotsImagenes";
import type { MapaImagenes } from "@/app/components/shared/imagenesSlots";

/** Bucket de Storage de las imágenes de invitaciones (migración 006). */
export const BUCKET_INVITACIONES = "invitaciones";

/** Mismo formato de path que valida la tabla (relativo, sin "..", sin "/" inicial). */
const PATH_VALIDO = /^[a-z0-9][a-z0-9._-]*(\/[a-z0-9][a-z0-9._-]*)+$/;

/**
 * URL pública de un archivo del bucket `invitaciones`:
 *   <NEXT_PUBLIC_SUPABASE_URL>/storage/v1/object/public/invitaciones/<path>
 * null si falta la configuración o el path no es válido.
 */
export function urlPublicaImagen(path: string): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  if (!base || !PATH_VALIDO.test(path) || path.includes("..")) return null;
  const ruta = path.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/${BUCKET_INVITACIONES}/${ruta}`;
}

type FilaImagen = { rol: string; path: string };

/**
 * Imágenes personalizadas de la invitación (diseno, slug): rol → URL pública.
 * Solo incluye roles que existen en el catálogo del diseño
 * (lib/slotsImagenes.ts); una fila con un rol desconocido o un path inválido
 * se ignora. Nunca lanza: ante cualquier problema devuelve {}.
 */
export async function leerImagenes(diseno: string, slug: string): Promise<MapaImagenes> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      console.warn(`[imagenesDb] Falta la configuración de Supabase; imágenes de respaldo para ${diseno}/${slug}.`);
      return {};
    }

    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: fetchConTope },
    });

    // Una sola consulta: las imágenes cuya invitación es (diseno, slug). El
    // !inner hace que el filtro por la invitación descarte las demás filas.
    const consulta = supabase
      .from("invitacion_imagenes")
      .select("rol, path, invitaciones!inner(diseno, slug)")
      .eq("invitaciones.diseno", diseno)
      .eq("invitaciones.slug", slug);

    const r = await conTope(consulta, TIMEOUT_MS + 500);
    if (!r) {
      console.warn(`[imagenesDb] Sin respuesta de Supabase a tiempo; imágenes de respaldo para ${diseno}/${slug}.`);
      return {};
    }
    if (r.error) {
      console.warn(`[imagenesDb] Error leyendo imágenes de ${diseno}/${slug}: ${r.error.message}; respaldo.`);
      return {};
    }

    const mapa: Record<string, string> = {};
    for (const fila of (r.data ?? []) as unknown as FilaImagen[]) {
      if (typeof fila?.rol !== "string" || typeof fila?.path !== "string") continue;
      if (!ROL_VALIDO.test(fila.rol) || !slotDe(diseno, fila.rol)) continue;
      const publica = urlPublicaImagen(fila.path);
      if (publica) mapa[fila.rol] = publica;
    }
    return mapa;
  } catch (e) {
    console.warn(
      `[imagenesDb] Falló la lectura de imágenes de ${diseno}/${slug}: ${e instanceof Error ? e.message : String(e)}; respaldo.`
    );
    return {};
  }
}

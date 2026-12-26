// Acciones de un clic sobre la tabla `invitaciones` (etapa 3A del panel).
//
// Corren en el navegador con el cliente de Supabase con sesión (anon key +
// cookies del login): RLS solo deja escribir a usuarios autenticados. Nunca la
// service role key.
//
// Transiciones (los triggers de la tabla completan el resto):
//   archivar   activa   -> expirada  (archivada_manual = true; el trigger pone expirada_en)
//   reactivar  expirada -> activa    (el trigger limpia expirada_en y archivada_manual)
//   borrar     activa|expirada -> borrada  (borrado lógico, se puede restaurar)
//   restaurar  borrada  -> activa si su fecha_expiracion no llegó; si ya pasó,
//              -> expirada con expirada_en = ahora. Ver `restauracion()`.
//   eliminar   borrada  -> DELETE real (no se puede deshacer)
//
// Cada escritura filtra también por el estado que se ve en pantalla: si otra
// pestaña (o expirar_invitaciones()) la cambió mientras tanto, no se toca nada y
// se avisa en vez de pisar el cambio.

import { createClient } from "@/lib/supabase/client";
import type { EstadoInvitacion } from "./TablaInvitaciones";

export type Accion = "archivar" | "reactivar" | "borrar" | "restaurar" | "eliminar";

export interface AccionUI {
  label: string;
  /** Mensaje de éxito. */
  hecho: string;
  peligro: boolean;
}

export const ACCION_UI: Record<Accion, AccionUI> = {
  archivar: { label: "Archivar", hecho: "Invitación archivada", peligro: false },
  reactivar: { label: "Reactivar", hecho: "Invitación reactivada", peligro: false },
  borrar: { label: "Borrar", hecho: "Invitación borrada", peligro: true },
  restaurar: { label: "Restaurar", hecho: "Invitación restaurada", peligro: false },
  eliminar: { label: "Eliminar definitivamente", hecho: "Invitación eliminada definitivamente", peligro: true },
};

/** Acciones disponibles según el estado actual. */
export function accionesPara(estado: EstadoInvitacion): Accion[] {
  if (estado === "activa") return ["archivar", "borrar"];
  if (estado === "expirada") return ["reactivar", "borrar"];
  return ["restaurar", "eliminar"];
}

/**
 * Restaurar una borrada: si todavía no venció vuelve a `activa`. Si ya venció
 * va a `expirada` con `expirada_en = ahora`. Si se la mandara a `activa`,
 * expirar_invitaciones() la volvería a vencer en su próxima corrida. Y si se
 * conservara el `expirada_en` viejo (el trigger lo mantiene cuando ya tiene
 * valor), en esa misma corrida pasaría a borrada otra vez.
 */
export function restauracion(expiraIso: string | null): {
  destino: EstadoInvitacion;
  patch: Record<string, unknown>;
} {
  const vencida = expiraIso !== null && new Date(expiraIso).getTime() < Date.now();
  if (!vencida) return { destino: "activa", patch: { estado: "activa" } };
  return {
    destino: "expirada",
    patch: { estado: "expirada", expirada_en: new Date().toISOString(), archivada_manual: false },
  };
}

export type ResultadoAccion =
  | { ok: true; estado: EstadoInvitacion | null } // null = eliminada
  | { ok: false; error: string; sesionVencida?: boolean };

interface ErrorSupabase {
  code?: string;
  message?: string;
  status?: number;
}

function traducirError(e: ErrorSupabase): ResultadoAccion {
  const code = e.code ?? "";
  if (code === "PGRST301" || code === "42501" || e.status === 401) {
    return {
      ok: false,
      sesionVencida: true,
      error: "Tu sesión venció o no tienes permiso. Vuelve a iniciar sesión.",
    };
  }
  return { ok: false, error: `No se pudo completar la acción: ${e.message || "error desconocido"}` };
}

export async function ejecutarAccion(
  accion: Accion,
  fila: { id: string; estado: EstadoInvitacion; expiraIso: string | null }
): Promise<ResultadoAccion> {
  const supabase = createClient();

  // Sin sesión válida, RLS rechazaría la escritura: mejor mandar al login.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, sesionVencida: true, error: "Tu sesión venció. Vuelve a iniciar sesión." };
  }

  const tabla = supabase.from("invitaciones");

  if (accion === "eliminar") {
    const { data, error } = await tabla
      .delete()
      .eq("id", fila.id)
      .eq("estado", "borrada")
      .select("id");
    if (error) return traducirError(error);
    if (!data || data.length === 0) return sinCambios();
    return { ok: true, estado: null };
  }

  const patch: Record<string, unknown> =
    accion === "archivar"
      ? { estado: "expirada", archivada_manual: true }
      : accion === "reactivar"
        ? { estado: "activa" }
        : accion === "borrar"
          ? { estado: "borrada" }
          : restauracion(fila.expiraIso).patch;

  const { data, error } = await tabla
    .update(patch)
    .eq("id", fila.id)
    .eq("estado", fila.estado)
    .select("id, estado");
  if (error) return traducirError(error);
  if (!data || data.length === 0) return sinCambios();
  return { ok: true, estado: data[0].estado as EstadoInvitacion };
}

function sinCambios(): ResultadoAccion {
  return {
    ok: false,
    error:
      "No se hizo ningún cambio: la invitación ya no existe o cambió de estado desde que abriste la página. Recarga para ver su estado actual.",
  };
}

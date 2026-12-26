// Edición de los datos de texto de una invitación (etapa 3B del panel).
// `datos_extra` (jsonb) y las imágenes NO se editan aquí.
//
// Corre en el navegador con el cliente con sesión (anon key + RLS). Nunca la
// service role key.
//
// Concurrencia: el formulario recuerda el `updated_at` con el que se abrió y el
// UPDATE filtra por él. Si la fila cambió mientras tanto (otra pestaña, una
// acción de un clic, expirar_invitaciones()), el UPDATE no toca nada y se avisa.

import { createClient } from "@/lib/supabase/client";
import { limaAUtc, utcALima } from "./zonaHoraria";
import type { InvitacionListaRow } from "./filaInvitacion";

/**
 * Diseños que puede tener una invitación. Tiene que coincidir con el CHECK
 * `invitaciones_diseno_check` de la tabla: chocolatada y conejito se agregan
 * con supabase/migrations/003_disenos_chocolatada_conejito.sql. Mientras esa
 * migración no se corra, la base los rechaza y el formulario lo explica.
 */
export const DISENOS_VALIDOS = [
  "qori",
  "chosas",
  "playa",
  "oliva",
  "tortuga-tropical",
  "cabo-azul",
  "kpop-guerreras",
  "chocolatada",
  "conejito",
] as const;

export const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const COLUMNAS_EDICION =
  "id, slug, diseno, estado, nombre_1, nombre_2, titulo, fecha_evento, fecha_expiracion, fecha_texto, hora_texto, lugar_nombre, lugar_direccion, lugar_lat, lugar_lng, whatsapp, mensaje_whatsapp, rsvp_fecha_limite, updated_at";

interface InvitacionEdicionRow {
  id: string;
  slug: string;
  diseno: string;
  nombre_1: string | null;
  nombre_2: string | null;
  titulo: string | null;
  fecha_evento: string;
  fecha_expiracion: string | null;
  fecha_texto: string | null;
  hora_texto: string | null;
  lugar_nombre: string | null;
  lugar_direccion: string | null;
  lugar_lat: number | string | null;
  lugar_lng: number | string | null;
  whatsapp: string | null;
  mensaje_whatsapp: string | null;
  rsvp_fecha_limite: string | null;
  updated_at: string;
}

/** Valores del formulario: todo como texto, tal como lo escribe el usuario. */
export interface FormInvitacion {
  slug: string;
  diseno: string;
  nombre_1: string;
  nombre_2: string;
  titulo: string;
  /** datetime-local en hora de Lima. */
  fecha_evento: string;
  /** datetime-local en hora de Lima; vacío = la recalcula el trigger. */
  fecha_expiracion: string;
  fecha_texto: string;
  hora_texto: string;
  lugar_nombre: string;
  lugar_direccion: string;
  lugar_lat: string;
  lugar_lng: string;
  whatsapp: string;
  mensaje_whatsapp: string;
  rsvp_fecha_limite: string;
}

export type CampoForm = keyof FormInvitacion;
export type ErroresForm = Partial<Record<CampoForm, string>>;

const txt = (v: string | number | null | undefined) =>
  v === null || v === undefined ? "" : String(v);

function aForm(r: InvitacionEdicionRow): FormInvitacion {
  return {
    slug: r.slug,
    diseno: r.diseno,
    nombre_1: txt(r.nombre_1),
    nombre_2: txt(r.nombre_2),
    titulo: txt(r.titulo),
    fecha_evento: utcALima(r.fecha_evento),
    fecha_expiracion: utcALima(r.fecha_expiracion),
    fecha_texto: txt(r.fecha_texto),
    hora_texto: txt(r.hora_texto),
    lugar_nombre: txt(r.lugar_nombre),
    lugar_direccion: txt(r.lugar_direccion),
    lugar_lat: txt(r.lugar_lat),
    lugar_lng: txt(r.lugar_lng),
    whatsapp: txt(r.whatsapp),
    mensaje_whatsapp: txt(r.mensaje_whatsapp),
    rsvp_fecha_limite: txt(r.rsvp_fecha_limite),
  };
}

/** WhatsApp sin espacios, guiones, paréntesis ni "+". */
export function normalizarWhatsapp(v: string): string {
  return v.replace(/[\s\-().+]/g, "");
}

function numero(v: string): number | null | "invalido" {
  const s = v.trim().replace(",", ".");
  if (s === "") return null;
  if (!/^-?\d+(\.\d+)?$/.test(s)) return "invalido";
  return Number(s);
}

export function validar(f: FormInvitacion): ErroresForm {
  const e: ErroresForm = {};
  const slug = f.slug.trim();
  if (!slug) e.slug = "El slug es obligatorio.";
  else if (!SLUG_REGEX.test(slug))
    e.slug =
      "Solo minúsculas sin tildes, números y guiones simples entre palabras (ej. ana-y-luis).";

  if (!(DISENOS_VALIDOS as readonly string[]).includes(f.diseno))
    e.diseno = "Elige un diseño de la lista.";

  if (!f.fecha_evento) e.fecha_evento = "La fecha del evento es obligatoria.";
  else if (!limaAUtc(f.fecha_evento)) e.fecha_evento = "Fecha u hora inválida.";

  if (f.fecha_expiracion && !limaAUtc(f.fecha_expiracion))
    e.fecha_expiracion = "Fecha u hora inválida.";

  const lat = numero(f.lugar_lat);
  if (lat === "invalido") e.lugar_lat = "Debe ser un número (ej. -11.489522).";
  else if (lat !== null && (lat < -90 || lat > 90))
    e.lugar_lat = "La latitud va de -90 a 90.";

  const lng = numero(f.lugar_lng);
  if (lng === "invalido") e.lugar_lng = "Debe ser un número (ej. -77.206264).";
  else if (lng !== null && (lng < -180 || lng > 180))
    e.lugar_lng = "La longitud va de -180 a 180.";

  const wa = normalizarWhatsapp(f.whatsapp);
  if (wa && !/^\d{8,15}$/.test(wa))
    e.whatsapp =
      "Solo dígitos con código de país, sin + ni espacios (ej. 51993092110).";

  return e;
}

/** Texto de una línea: recortado; vacío → null. */
const linea = (v: string) => (v.trim() === "" ? null : v.trim());

/** Patch para el UPDATE. Asume que `validar(f)` no devolvió errores. */
function aPatch(f: FormInvitacion): Record<string, unknown> {
  const lat = numero(f.lugar_lat);
  const lng = numero(f.lugar_lng);
  const wa = normalizarWhatsapp(f.whatsapp);
  return {
    slug: f.slug.trim(),
    diseno: f.diseno,
    nombre_1: linea(f.nombre_1),
    nombre_2: linea(f.nombre_2),
    titulo: linea(f.titulo),
    fecha_evento: limaAUtc(f.fecha_evento),
    // null → el trigger la calcula como fecha_evento + 3 días.
    fecha_expiracion: f.fecha_expiracion ? limaAUtc(f.fecha_expiracion) : null,
    fecha_texto: linea(f.fecha_texto),
    hora_texto: linea(f.hora_texto),
    lugar_nombre: linea(f.lugar_nombre),
    lugar_direccion: linea(f.lugar_direccion),
    lugar_lat: lat === "invalido" ? null : lat,
    lugar_lng: lng === "invalido" ? null : lng,
    whatsapp: wa === "" ? null : wa,
    // Se guarda tal cual (saltos de línea y emojis); solo espacios → null.
    mensaje_whatsapp:
      f.mensaje_whatsapp.trim() === "" ? null : f.mensaje_whatsapp,
    rsvp_fecha_limite: linea(f.rsvp_fecha_limite),
  };
}

export type Cargado =
  | { ok: true; form: FormInvitacion; updatedAt: string }
  | { ok: false; error: string; sesionVencida?: boolean };

export type Guardado =
  | {
      ok: true;
      fila: InvitacionListaRow;
      form: FormInvitacion;
      updatedAt: string;
    }
  | { ok: false; error: string; sesionVencida?: boolean; campo?: CampoForm };

interface ErrorSupabase {
  code?: string;
  message?: string;
  details?: string;
  status?: number;
}

function esSesion(e: ErrorSupabase): boolean {
  return e.code === "PGRST301" || e.code === "42501" || e.status === 401;
}

async function sesionValida(): Promise<boolean> {
  const {
    data: { user },
  } = await createClient().auth.getUser();
  return !!user;
}

export async function cargarInvitacion(id: string): Promise<Cargado> {
  if (!(await sesionValida())) {
    return {
      ok: false,
      sesionVencida: true,
      error: "Tu sesión venció. Vuelve a iniciar sesión.",
    };
  }
  const { data, error } = await createClient()
    .from("invitaciones")
    .select(COLUMNAS_EDICION)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    if (esSesion(error))
      return { ok: false, sesionVencida: true, error: "Tu sesión venció." };
    return {
      ok: false,
      error: `No se pudo cargar la invitación: ${error.message}`,
    };
  }
  if (!data)
    return {
      ok: false,
      error: "La invitación ya no existe. Recarga la página.",
    };
  const row = data as InvitacionEdicionRow;
  return { ok: true, form: aForm(row), updatedAt: row.updated_at };
}

function traducirError(e: ErrorSupabase, f: FormInvitacion): Guardado {
  if (esSesion(e)) {
    return {
      ok: false,
      sesionVencida: true,
      error: "Tu sesión venció. Vuelve a iniciar sesión.",
    };
  }
  const texto = `${e.message ?? ""} ${e.details ?? ""}`;
  if (e.code === "23505") {
    return {
      ok: false,
      campo: "slug",
      error: `Ya existe otra invitación con el slug "${f.slug.trim()}" en el diseño "${f.diseno}". Elige otro slug.`,
    };
  }
  if (e.code === "23514") {
    if (texto.includes("slug_formato")) {
      return {
        ok: false,
        campo: "slug",
        error: "La base de datos rechazó el formato del slug.",
      };
    }
    if (texto.includes("diseno_check")) {
      return {
        ok: false,
        campo: "diseno",
        error: `La base de datos todavía no acepta el diseño "${f.diseno}". Hay que correr la migración supabase/migrations/003_disenos_chocolatada_conejito.sql en el SQL Editor de Supabase.`,
      };
    }
    return {
      ok: false,
      error: `La base de datos rechazó los datos: ${e.message}`,
    };
  }
  return {
    ok: false,
    error: `No se pudieron guardar los cambios: ${e.message || "error desconocido"}`,
  };
}

export async function guardarInvitacion(
  id: string,
  updatedAt: string,
  f: FormInvitacion,
): Promise<Guardado> {
  if (!(await sesionValida())) {
    return {
      ok: false,
      sesionVencida: true,
      error: "Tu sesión venció. Vuelve a iniciar sesión.",
    };
  }
  const { data, error } = await createClient()
    .from("invitaciones")
    .update(aPatch(f))
    .eq("id", id)
    .eq("updated_at", updatedAt)
    // COLUMNAS_EDICION ya incluye todo lo de COLUMNAS_LISTA menos created_at.
    .select(`${COLUMNAS_EDICION}, created_at`);
  if (error) return traducirError(error, f);
  if (!data || data.length === 0) {
    return {
      ok: false,
      error:
        "No se guardó nada: la invitación cambió (o se eliminó) desde que abriste el formulario. Copia lo que necesites, cierra y recarga la página para ver su versión actual.",
    };
  }
  const row = data[0] as unknown as InvitacionListaRow & InvitacionEdicionRow;
  return { ok: true, fila: row, form: aForm(row), updatedAt: row.updated_at };
}

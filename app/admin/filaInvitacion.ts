// Formato de una fila de `invitaciones` para la tabla del panel. Lo usan el
// servidor (ListaInvitaciones, carga inicial) y el navegador (refrescar una
// fila después de editarla), así que no puede depender de nada solo-servidor.

import { designs } from "@/lib/designs";
import { INVITACIONES } from "@/lib/invitaciones";
import { ZONA_LIMA } from "./zonaHoraria";

export type EstadoInvitacion = "activa" | "expirada" | "borrada";

export interface FilaInvitacion {
  id: string;
  titulo: string;
  diseno: string;
  disenoNombre: string;
  slug: string;
  ruta: string;
  /** false si la ruta no existe en el sitio (no está en lib/invitaciones.ts). */
  tienePagina: boolean;
  estado: EstadoInvitacion;
  fechaEvento: string;
  fechaExpiracion: string;
  /** fecha_expiracion cruda (ISO) para decidir a qué estado vuelve al restaurar. */
  expiraIso: string | null;
  creada: string;
}

/** Columnas que necesita la tabla. */
export const COLUMNAS_LISTA =
  "id, slug, diseno, estado, fecha_evento, fecha_expiracion, titulo, nombre_1, nombre_2, created_at";

export interface InvitacionListaRow {
  id: string;
  slug: string;
  diseno: string;
  estado: EstadoInvitacion;
  fecha_evento: string | null;
  fecha_expiracion: string | null;
  titulo: string | null;
  nombre_1: string | null;
  nombre_2: string | null;
  created_at: string;
}

// Rutas de cliente que existen de verdad (registro de lib/invitaciones.ts).
const RUTAS_CON_PAGINA = new Set(INVITACIONES.map((i) => i.ruta));

export function fechaLegible(iso: string | null, conHora: boolean): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-PE", {
    timeZone: ZONA_LIMA,
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(conHora ? { hour: "numeric", minute: "2-digit" } : {}),
  });
}

function tituloDe(r: InvitacionListaRow): string {
  if (r.titulo?.trim()) return r.titulo.trim();
  const nombres = [r.nombre_1, r.nombre_2].filter((n) => n?.trim());
  return nombres.length ? nombres.join(" & ") : "(sin título)";
}

/** Ruta pública de una invitación: <ruta del diseño>/<slug>. */
export function rutaDe(diseno: string, slug: string): string {
  const diseño = designs.find((d) => d.id === diseno);
  return `${diseño?.ruta ?? `/${diseno}`}/${slug}`;
}

export function aFila(r: InvitacionListaRow): FilaInvitacion {
  const ruta = rutaDe(r.diseno, r.slug);
  return {
    id: r.id,
    titulo: tituloDe(r),
    diseno: r.diseno,
    disenoNombre: designs.find((d) => d.id === r.diseno)?.nombre ?? r.diseno,
    slug: r.slug,
    ruta,
    tienePagina: RUTAS_CON_PAGINA.has(ruta),
    estado: r.estado,
    fechaEvento: fechaLegible(r.fecha_evento, true),
    fechaExpiracion: fechaLegible(r.fecha_expiracion, true),
    expiraIso: r.fecha_expiracion,
    creada: fechaLegible(r.created_at, false),
  };
}

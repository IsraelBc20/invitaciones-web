// Lee TODAS las invitaciones de Supabase (tabla `invitaciones`) con la sesión
// del admin: la política "Autenticados leen todas" deja ver también las
// borradas. Corre en el servidor; las fechas se formatean aquí (zona de Lima)
// para que el HTML del servidor y el del navegador sean idénticos.
//
// Las acciones (etapa 3A) corren en el navegador: ver accionesInvitacion.ts.

import { createClient } from "@/lib/supabase/server";
import { designs } from "@/lib/designs";
import { INVITACIONES } from "@/lib/invitaciones";
import { ADMIN } from "./AdminShell";
import TablaInvitaciones, { type EstadoInvitacion, type FilaInvitacion } from "./TablaInvitaciones";

interface InvitacionRow {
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

const COLUMNAS =
  "id, slug, diseno, estado, fecha_evento, fecha_expiracion, titulo, nombre_1, nombre_2, created_at";

// Rutas de cliente que existen de verdad (registro de lib/invitaciones.ts).
const RUTAS_CON_PAGINA = new Set(INVITACIONES.map((i) => i.ruta));

function fecha(iso: string | null, conHora: boolean): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-PE", {
    timeZone: "America/Lima",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(conHora ? { hour: "numeric", minute: "2-digit" } : {}),
  });
}

function tituloDe(r: InvitacionRow): string {
  if (r.titulo?.trim()) return r.titulo.trim();
  const nombres = [r.nombre_1, r.nombre_2].filter((n) => n?.trim());
  return nombres.length ? nombres.join(" & ") : "(sin título)";
}

function aFila(r: InvitacionRow): FilaInvitacion {
  const diseño = designs.find((d) => d.id === r.diseno);
  const ruta = `${diseño?.ruta ?? `/${r.diseno}`}/${r.slug}`;
  return {
    id: r.id,
    titulo: tituloDe(r),
    diseno: r.diseno,
    disenoNombre: diseño?.nombre ?? r.diseno,
    slug: r.slug,
    ruta,
    tienePagina: RUTAS_CON_PAGINA.has(ruta),
    estado: r.estado,
    fechaEvento: fecha(r.fecha_evento, true),
    fechaExpiracion: fecha(r.fecha_expiracion, true),
    expiraIso: r.fecha_expiracion,
    creada: fecha(r.created_at, false),
  };
}

export default async function ListaInvitaciones() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitaciones")
    .select(COLUMNAS)
    .order("fecha_evento", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[admin] No se pudieron cargar las invitaciones:", error.message);
    return (
      <div
        role="alert"
        style={{
          background: ADMIN.errorBg,
          border: "1px solid #fecdca",
          color: ADMIN.error,
          borderRadius: 12,
          padding: "20px",
          fontSize: 15,
        }}
      >
        No se pudieron cargar las invitaciones. Recarga la página en unos segundos.
      </div>
    );
  }

  const filas = ((data ?? []) as InvitacionRow[]).map(aFila);
  return <TablaInvitaciones filas={filas} />;
}

export function CargandoInvitaciones() {
  return (
    <div
      role="status"
      style={{
        background: ADMIN.card,
        border: `1px solid ${ADMIN.border}`,
        borderRadius: 12,
        padding: "32px 20px",
        textAlign: "center",
        color: ADMIN.muted,
        fontSize: 15,
      }}
    >
      Cargando invitaciones...
    </div>
  );
}

// Lee TODAS las invitaciones de Supabase (tabla `invitaciones`) con la sesión
// del admin: la política "Autenticados leen todas" deja ver también las
// borradas. Corre en el servidor; las fechas se formatean aquí (zona de Lima)
// para que el HTML del servidor y el del navegador sean idénticos.
//
// Las acciones (etapa 3A) y la edición (3B) corren en el navegador: ver
// accionesInvitacion.ts y edicionInvitacion.ts.

import { createClient } from "@/lib/supabase/server";
import { ADMIN } from "./AdminShell";
import {
  COLUMNAS_LISTA,
  aFila,
  type InvitacionListaRow,
} from "./filaInvitacion";
import TablaInvitaciones from "./TablaInvitaciones";

export default async function ListaInvitaciones() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitaciones")
    .select(COLUMNAS_LISTA)
    .order("fecha_evento", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error(
      "[admin] No se pudieron cargar las invitaciones:",
      error.message,
    );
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
        No se pudieron cargar las invitaciones. Recarga la página en unos
        segundos.
      </div>
    );
  }

  const filas = ((data ?? []) as InvitacionListaRow[]).map(aFila);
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

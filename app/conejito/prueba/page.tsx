import type { Metadata } from "next";
import { cache } from "react";
import InvitationConejito from "@/app/components/conejito/InvitationConejito";
import { DATOS_DEMO, conejitoDesdeDb } from "@/app/components/conejito/datosConejito";
import { leerInvitacion } from "@/lib/invitacionDb";

// PILOTO de la etapa 5A (26 dic 2026): la primera ruta que lee sus datos de
// texto desde la tabla `invitaciones` de Supabase (fila conejito/prueba, con
// datos ficticios: supabase/pruebas/conejito_prueba.sql).
//
// - Respaldo campo por campo: lo que falte o no sea válido en la fila sale de
//   DATOS_DEMO (datos ficticios del código). Sin fila o con Supabase caído, la
//   página es idéntica a la de la demo, sin banner.
// - NO es un cliente: fuera del catálogo (no está en lib/designs.ts ni en
//   lib/invitaciones.ts) y sin indexar.
// - Se regenera en segundo plano como mucho cada REVALIDAR segundos (ISR): el
//   invitado siempre recibe HTML ya generado. Al compilar lee la fila una vez;
//   si Supabase no responde, compila igual con el respaldo.

const DISENO = "conejito";
const SLUG = "prueba";

// Segundos entre regeneraciones. Corto para poder probar el panel; el paso 3
// del plan agrega la revalidación al guardar.
export const revalidate = 60;

// generateMetadata y la página piden la misma fila: cache() hace una sola
// consulta por render.
const leer = cache(() => leerInvitacion(DISENO, SLUG));

export async function generateMetadata(): Promise<Metadata> {
  const fila = await leer();
  return {
    title: `${fila?.titulo?.trim() || "Prueba Conejito"} (prueba)`,
    robots: { index: false, follow: false, nocache: true },
  };
}

export default async function Page() {
  const datos = conejitoDesdeDb(await leer(), DATOS_DEMO);
  return <InvitationConejito datos={datos} />;
}

import type { Metadata } from "next";
import { cache } from "react";
import InvitationConejito from "@/app/components/conejito/InvitationConejito";
import { DATOS_DEMO, conejitoDesdeDb } from "@/app/components/conejito/datosConejito";
import { leerInvitacion } from "@/lib/invitacionDb";
import { leerImagenes } from "@/lib/imagenesDb";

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
// - Imágenes (etapa 5B, paso 4, 26 dic 2026): la ÚNICA ruta que lee
//   invitacion_imagenes. leerImagenes devuelve rol → URL pública de Storage
//   solo para los slots con fila (filtrados por lib/slotsImagenes.ts); los
//   demás, y todos si Supabase falla, usan la imagen de public/ de siempre. Si
//   la URL de Storage no carga en el navegador, el componente cae a esa misma
//   imagen de public/.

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
  // Las dos consultas en paralelo (cada una con su tope de ~3 s).
  const [fila, imagenes] = await Promise.all([leer(), leerImagenes(DISENO, SLUG)]);
  const datos = conejitoDesdeDb(fila, DATOS_DEMO);
  // Sin imágenes personalizadas la prop NO se pasa (ni siquiera como
  // undefined, que viaja al navegador como "$undefined"): así la página queda
  // idéntica a la de antes del paso 4.
  const extra = Object.keys(imagenes).length > 0 ? { imagenes } : {};
  return <InvitationConejito datos={datos} {...extra} />;
}

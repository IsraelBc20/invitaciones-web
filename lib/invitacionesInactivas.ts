import type { Metadata } from "next";

/**
 * Invitaciones de cliente que ya cumplieron su función (el evento pasó).
 *
 * Si una ruta está en `true`, su page.tsx muestra la pantalla
 * "Esta invitación ya no está disponible" (InvitacionNoDisponible) en lugar
 * de la invitación, y no carga nada de su contenido.
 *
 * PARA REVERTIR: poner la ruta en `false` (o borrar la línea) y volver a
 * compilar / desplegar. La invitación vuelve tal cual estaba: su page.tsx
 * no se tocó más allá del `if` del principio.
 *
 * PARA DESACTIVAR OTRA: agregar su ruta aquí en `true` y, en su page.tsx,
 * copiar el patrón de app/tortuga-tropical/israel-y-marisol/page.tsx
 * (el `if (invitacionInactiva(RUTA))` y la metadata).
 *
 * Provisorio hasta que el panel de administración lo maneje solo.
 */
export const INVITACIONES_INACTIVAS: Record<string, boolean> = {
  // Boda del 12 sep 2026
  "/tortuga-tropical/israel-y-marisol": true,
  // Cumpleaños del 27 nov 2026
  "/cumpleanos/kpop-guerreras/emilia": true,
};

export function invitacionInactiva(ruta: string): boolean {
  return INVITACIONES_INACTIVAS[ruta] === true;
}

export const METADATA_NO_DISPONIBLE: Metadata = {
  title: "Invitación no disponible",
  description: "Esta invitación ya no está disponible.",
  robots: { index: false },
};

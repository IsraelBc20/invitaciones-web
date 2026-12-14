import type { Metadata } from "next";

/**
 * Registro de las invitaciones de CLIENTES (las demos están en lib/designs.ts).
 * Reemplaza a lib/invitacionesInactivas.ts (14 dic 2026). Provisorio hasta que
 * el panel de administración maneje esto solo.
 *
 * - `activa: false` → la invitación Y su galería muestran la pantalla
 *   "Esta invitación ya no está disponible" (InvitacionNoDisponible) y no
 *   cargan nada de su contenido. PARA REVERTIR: poner `activa: true` y volver
 *   a compilar / desplegar; la página vuelve tal cual estaba.
 * - `mostrarEnCatalogo`: si se puede mostrar en el catálogo como ejemplo real.
 *   Por defecto false: estas rutas muestran nombres y dirección reales, así que
 *   solo se activa con permiso del cliente. (El catálogo todavía no lo usa.)
 *
 * Para que `activa` tenga efecto, la page.tsx de la ruta (y de su galería)
 * tiene que consultar `rutaInactiva(RUTA)`: copiar el patrón de
 * app/tortuga-tropical/israel-y-marisol/page.tsx. Al agregar un cliente nuevo,
 * sumarlo aquí y usar ese patrón en su página.
 */
export interface Invitacion {
  /** URL de la invitación. */
  ruta: string;
  /** null si la invitación no tiene galería. */
  galeriaRuta: string | null;
  /** id del diseño en lib/designs.ts. */
  diseño: string;
  /** Nombre para mostrar (catálogo, panel). */
  titulo: string;
  /** Fecha del evento (AAAA-MM-DD), solo informativa. */
  fecha: string;
  activa: boolean;
  mostrarEnCatalogo: boolean;
}

export const INVITACIONES: Invitacion[] = [
  {
    ruta: "/oliva/israel-y-marisol",
    galeriaRuta: "/oliva/israel-y-marisol/galeria",
    diseño: "oliva",
    titulo: "Israel & Marisol",
    fecha: "2026-09-12",
    activa: true,
    mostrarEnCatalogo: false,
  },
  {
    ruta: "/playa/israel-y-marisol",
    galeriaRuta: "/playa/israel-y-marisol/galeria",
    diseño: "playa",
    titulo: "Israel & Marisol",
    fecha: "2026-09-12",
    activa: true,
    mostrarEnCatalogo: false,
  },
  {
    ruta: "/cabo-azul/israel-y-marisol",
    galeriaRuta: "/cabo-azul/israel-y-marisol/galeria",
    diseño: "cabo-azul",
    titulo: "Israel & Marisol",
    fecha: "2026-09-12",
    activa: true,
    mostrarEnCatalogo: false,
  },
  {
    // Boda pasada: invitación y galería apagadas (14 dic 2026).
    ruta: "/tortuga-tropical/israel-y-marisol",
    galeriaRuta: "/tortuga-tropical/israel-y-marisol/galeria",
    diseño: "tortuga-tropical",
    titulo: "Israel & Marisol",
    fecha: "2026-09-12",
    activa: false,
    mostrarEnCatalogo: false,
  },
  {
    // Cumpleaños pasado: apagada (14 dic 2026).
    ruta: "/cumpleanos/kpop-guerreras/emilia",
    galeriaRuta: null,
    diseño: "kpop-guerreras",
    titulo: "Emilia cumple 4 años",
    fecha: "2026-11-27",
    activa: false,
    mostrarEnCatalogo: false,
  },
  {
    // OJO: su page.tsx TODAVÍA NO consulta este registro (no se toca nada de
    // chocolatada hasta después del evento del 20 dic 2026), así que cambiar
    // `activa` aquí no tiene efecto hasta conectarla con el patrón de arriba.
    ruta: "/chocolatada/fam-barrientos",
    galeriaRuta: null,
    diseño: "chocolatada",
    titulo: "Fam. Barrientos",
    fecha: "2026-12-20",
    activa: true,
    mostrarEnCatalogo: false,
  },
  {
    ruta: "/conejito/kai-ming",
    galeriaRuta: null,
    diseño: "conejito",
    titulo: "Baby Shower de Kai Ming",
    fecha: "2026-12-19",
    activa: true,
    mostrarEnCatalogo: false,
  },
];

/** true si `ruta` es una invitación (o la galería de una) marcada como inactiva. */
export function rutaInactiva(ruta: string): boolean {
  return INVITACIONES.some((i) => !i.activa && (i.ruta === ruta || i.galeriaRuta === ruta));
}

export const METADATA_NO_DISPONIBLE: Metadata = {
  title: "Invitación no disponible",
  description: "Esta invitación ya no está disponible.",
  robots: { index: false },
};

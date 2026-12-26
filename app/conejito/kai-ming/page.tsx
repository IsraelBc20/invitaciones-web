import type { Metadata } from "next";
import InvitationConejito from "@/app/components/conejito/InvitationConejito";
import { CLIENTES, conejitoDesdeDb } from "@/app/components/conejito/datosConejito";
import InvitacionNoDisponible from "@/app/components/shared/InvitacionNoDisponible";
import { leerInvitacion } from "@/lib/invitacionDb";
import { METADATA_NO_DISPONIBLE, rutaInactiva } from "@/lib/invitaciones";

// Invitación REAL del baby shower de Kai Ming (diseño Conejito): sin banner de
// demo y con su propia alcancía.
//
// Etapa 5A, paso 4 (26 dic 2026): lee sus datos de texto de la fila
// conejito/kai-ming de la tabla `invitaciones` (migración 005), con
// CLIENTES["kai-ming"] (datosConejito.ts) como respaldo CAMPO POR CAMPO: lo que
// falte o no sea válido en la fila sale del código, y sin fila o con Supabase
// caído la página es la de siempre. Cambia: cuenta regresiva, enlace de Maps,
// WhatsApp y mensaje del RSVP, Yape y cuenta bancaria. El QR y todo lo que
// está dibujado en las imágenes siguen saliendo del código (etapa 5B).
//
// La visibilidad NO la decide el `estado` de la tabla: sigue en
// lib/invitaciones.ts (rutaInactiva).

const RUTA = "/conejito/kai-ming";
const DISENO = "conejito";
const SLUG = "kai-ming";
const INACTIVA = rutaInactiva(RUTA);
const RESPALDO = CLIENTES[SLUG];

// ISR, igual que /conejito/prueba: se regenera en segundo plano como mucho
// cada 60 s, y al guardar en el panel se regenera al instante
// (POST /api/admin/revalidar con esta ruta).
export const revalidate = 60;

// La metadata queda fija (no sale de la base): así el <head> no cambia.
export const metadata: Metadata = INACTIVA ? METADATA_NO_DISPONIBLE : {
  title: "Baby Shower de Kai Ming — 19 de Diciembre 2026",
  description: "Te invitamos a celebrar la llegada de Kai Ming",
};

export default async function Page() {
  // Si está apagada en lib/invitaciones.ts (evento pasado), no se muestra ni
  // se consulta Supabase.
  if (INACTIVA) return <InvitacionNoDisponible />;

  const datos = conejitoDesdeDb(await leerInvitacion(DISENO, SLUG), RESPALDO);
  return <InvitationConejito datos={datos} />;
}

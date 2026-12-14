import type { Metadata } from "next";
import InvitationConejito from "@/app/components/conejito/InvitationConejito";
import InvitacionNoDisponible from "@/app/components/shared/InvitacionNoDisponible";
import { METADATA_NO_DISPONIBLE, rutaInactiva } from "@/lib/invitaciones";

// Invitación REAL del baby shower de Kai Ming (diseño Conejito): sin banner de
// demo y con su propia alcancía (QR y Yape en CLIENTES["kai-ming"] del componente).

const RUTA = "/conejito/kai-ming";
const INACTIVA = rutaInactiva(RUTA);

export const metadata: Metadata = INACTIVA ? METADATA_NO_DISPONIBLE : {
  title: "Baby Shower de Kai Ming — 19 de Diciembre 2026",
  description: "Te invitamos a celebrar la llegada de Kai Ming",
};

export default function Page() {
  // Si está apagada en lib/invitaciones.ts (evento pasado), no se muestra.
  if (INACTIVA) return <InvitacionNoDisponible />;

  return <InvitationConejito cliente="kai-ming" />;
}

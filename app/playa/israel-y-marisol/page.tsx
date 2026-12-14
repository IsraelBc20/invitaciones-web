import type { Metadata } from "next";
import InvitationPlaya from "@/app/components/playa/InvitationPlaya";
import InvitacionNoDisponible from "@/app/components/shared/InvitacionNoDisponible";
import { METADATA_NO_DISPONIBLE, rutaInactiva } from "@/lib/invitaciones";

// Invitación REAL de Israel & Marisol (diseño Playa): sin banner de demo.

const RUTA = "/playa/israel-y-marisol";
const INACTIVA = rutaInactiva(RUTA);

export const metadata: Metadata = INACTIVA ? METADATA_NO_DISPONIBLE : {
  title: "Israel & Marisol — 12 de Septiembre 2026",
  description: "Estamos felices de invitarte a nuestra boda civil",
};

export default function Page() {
  // Si está apagada en lib/invitaciones.ts (evento pasado), no se muestra.
  if (INACTIVA) return <InvitacionNoDisponible />;

  return (
    <InvitationPlaya
      invitation="israel-y-marisol"
      galeriaHref="/playa/israel-y-marisol/galeria"
      photosPath="/playa/israel-y-marisol/photos"
      musicSrc="/playa/israel-y-marisol/music.mp3"
    />
  );
}

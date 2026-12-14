import type { Metadata } from "next";
import InvitationOliva from "@/app/components/oliva/InvitationOliva";
import InvitacionNoDisponible from "@/app/components/shared/InvitacionNoDisponible";
import { METADATA_NO_DISPONIBLE, rutaInactiva } from "@/lib/invitaciones";

// Invitación REAL de Israel & Marisol (diseño Oliva): sin banner de demo.
// Las imágenes que falten en su carpeta caen a las del demo.

const RUTA = "/oliva/israel-y-marisol";
const INACTIVA = rutaInactiva(RUTA);

export const metadata: Metadata = INACTIVA ? METADATA_NO_DISPONIBLE : {
  title: "Israel & Marisol — 12 de Septiembre 2026",
  description: "Estamos felices de invitarte a nuestra boda civil",
};

export default function Page() {
  // Si está apagada en lib/invitaciones.ts (evento pasado), no se muestra.
  if (INACTIVA) return <InvitacionNoDisponible />;

  return (
    <InvitationOliva
      photosPath="/oliva/israel-y-marisol/photos"
      musicSrc="/oliva/israel-y-marisol/music.mp3"
    />
  );
}

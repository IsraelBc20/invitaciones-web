import type { Metadata } from "next";
import InvitationTortuga from "@/app/components/tortuga-tropical/InvitationTortuga";
import InvitacionNoDisponible from "@/app/components/shared/InvitacionNoDisponible";
import { invitacionInactiva, METADATA_NO_DISPONIBLE } from "@/lib/invitacionesInactivas";

// Invitación REAL de Israel & Marisol (diseño Tortuga Tropical): sin banner de demo.

const RUTA = "/tortuga-tropical/israel-y-marisol";
const INACTIVA = invitacionInactiva(RUTA);

export const metadata: Metadata = INACTIVA ? METADATA_NO_DISPONIBLE : {
  title: "Israel & Marisol — 12 de Septiembre 2026",
  description: "Estamos felices de invitarte a nuestra boda civil",
};

export default function Page() {
  // Evento pasado: ver lib/invitacionesInactivas.ts para reactivarla.
  if (INACTIVA) return <InvitacionNoDisponible />;

  return (
    <InvitationTortuga
      invitation="israel-y-marisol"
      galeriaHref="/tortuga-tropical/israel-y-marisol/galeria"
      photosPath="/tortuga-tropical/israel-y-marisol/photos"
      // Por ahora la misma canción del demo; cuando el cliente tenga la suya
      // irá en /tortuga-tropical/israel-y-marisol/music.mp3
      musicSrc="/tortuga-tropical-demo/Lo_Mejor_De_Mi_Vida_Eres_Tu.mp3"
      // Sección "Ayúdanos con la playlist": solo esta ruta de cliente
      playlist
    />
  );
}

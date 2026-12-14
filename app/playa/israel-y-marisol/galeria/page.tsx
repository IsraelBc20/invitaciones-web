import type { Metadata } from "next";
import GalleryPlaya from "@/app/components/playa/GalleryPlaya";
import InvitacionNoDisponible from "@/app/components/shared/InvitacionNoDisponible";
import { METADATA_NO_DISPONIBLE, rutaInactiva } from "@/lib/invitaciones";

const RUTA = "/playa/israel-y-marisol/galeria";
const INACTIVA = rutaInactiva(RUTA);

export const metadata: Metadata = INACTIVA ? METADATA_NO_DISPONIBLE : {
  title: "Galería | Israel & Marisol",
  description: "Galería de fotos y videos de los invitados.",
};

export default function Page() {
  // Si está apagada en lib/invitaciones.ts (evento pasado), no se muestra.
  if (INACTIVA) return <InvitacionNoDisponible />;

  return (
    <GalleryPlaya
      invitation="israel-y-marisol"
      backHref="/playa/israel-y-marisol"
      musicSrc="/playa/israel-y-marisol/music.mp3"
    />
  );
}

import type { Metadata } from "next";
import GalleryOliva from "@/app/components/oliva/GalleryOliva";
import InvitacionNoDisponible from "@/app/components/shared/InvitacionNoDisponible";
import { METADATA_NO_DISPONIBLE, rutaInactiva } from "@/lib/invitaciones";

const RUTA = "/oliva/israel-y-marisol/galeria";
const INACTIVA = rutaInactiva(RUTA);

export const metadata: Metadata = INACTIVA ? METADATA_NO_DISPONIBLE : {
  title: "Galería | Israel & Marisol",
  description: "Galería de fotos y videos de los invitados.",
};

export default function Page() {
  // Si está apagada en lib/invitaciones.ts (evento pasado), no se muestra.
  if (INACTIVA) return <InvitacionNoDisponible />;

  return (
    <GalleryOliva
      invitation="israel-y-marisol"
      backHref="/oliva/israel-y-marisol"
      musicSrc="/oliva/israel-y-marisol/music.mp3"
    />
  );
}

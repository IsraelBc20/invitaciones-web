import type { Metadata } from "next";
import GalleryTortuga from "@/app/components/tortuga-tropical/GalleryTortuga";
import InvitacionNoDisponible from "@/app/components/shared/InvitacionNoDisponible";
import { METADATA_NO_DISPONIBLE, rutaInactiva } from "@/lib/invitaciones";

const RUTA = "/tortuga-tropical/israel-y-marisol/galeria";
const INACTIVA = rutaInactiva(RUTA);

export const metadata: Metadata = INACTIVA ? METADATA_NO_DISPONIBLE : {
  title: "Galería | Israel & Marisol",
  description: "Galería de fotos y videos de los invitados.",
};

export default function Page() {
  // Si está apagada en lib/invitaciones.ts (evento pasado), no se muestra.
  if (INACTIVA) return <InvitacionNoDisponible />;

  return (
    <GalleryTortuga
      invitation="israel-y-marisol"
      backHref="/tortuga-tropical/israel-y-marisol"
      // Por ahora la misma canción del demo; cuando el cliente tenga la suya
      // irá en /tortuga-tropical/israel-y-marisol/music.mp3
      musicSrc="/tortuga-tropical-demo/Lo_Mejor_De_Mi_Vida_Eres_Tu.mp3"
      emptyImage="/tortuga-tropical/israel-y-marisol/photos/foto-galeria.png"
    />
  );
}

import type { Metadata } from "next";
import GalleryCaboAzul from "@/app/components/cabo-azul/GalleryCaboAzul";
import InvitacionNoDisponible from "@/app/components/shared/InvitacionNoDisponible";
import { METADATA_NO_DISPONIBLE, rutaInactiva } from "@/lib/invitaciones";

const RUTA = "/cabo-azul/israel-y-marisol/galeria";
const INACTIVA = rutaInactiva(RUTA);

export const metadata: Metadata = INACTIVA ? METADATA_NO_DISPONIBLE : {
  title: "Galería | Israel & Marisol",
  description: "Galería de fotos y videos de los invitados.",
};

export default function Page() {
  // Si está apagada en lib/invitaciones.ts (evento pasado), no se muestra.
  if (INACTIVA) return <InvitacionNoDisponible />;

  return (
    <GalleryCaboAzul
      invitation="israel-y-marisol"
      backHref="/cabo-azul/israel-y-marisol"
      musicSrc="/cabo-azul-demo/music.mp3"
    />
  );
}

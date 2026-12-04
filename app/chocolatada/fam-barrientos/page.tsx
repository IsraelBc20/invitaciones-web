import type { Metadata } from "next";
import InvitationChocolatada from "@/app/components/chocolatada/InvitationChocolatada";

// Invitación de cliente de la Fam. Barrientos (diseño Chocolatada): sin banner
// de demo. La portada, las secciones en imagen y las postales del sobre salen
// de su propia carpeta; lo decorativo del diseño (sobre, botón, perrito,
// final), de /chocolatada-demo/photos.

export const metadata: Metadata = {
  title: "Chocolatada — Fam. Barrientos",
  description: "Te invitamos a nuestra chocolatada navideña",
};

export default function Page() {
  return (
    <InvitationChocolatada
      photosPath="/chocolatada/fam-barrientos"
      musicSrc="/chocolatada/fam-barrientos/audio.mp3"
      // La misma hora que dice su seccion-1.png (4 dic 2026: pasó de las 9:00
      // a las 10:00): la cuenta regresiva apunta a esta hora.
      evento={{ iso: "2026-12-20T10:00:00-05:00", hora: "10:00 a.m." }}
    />
  );
}

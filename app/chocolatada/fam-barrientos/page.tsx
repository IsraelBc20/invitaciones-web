import type { Metadata } from "next";
import InvitationChocolatada from "@/app/components/chocolatada/InvitationChocolatada";

// Invitación de cliente de la Fam. Barrientos (diseño Chocolatada): sin banner
// de demo. La portada y las secciones usan las decoraciones de
// /chocolatada-demo/photos; las postales del sobre (fondo-foto.png y
// foto1..foto4.png) salen de su propia carpeta.

export const metadata: Metadata = {
  title: "Chocolatada — Fam. Barrientos",
  description: "Te invitamos a nuestra chocolatada navideña",
};

export default function Page() {
  return (
    <InvitationChocolatada
      photosPath="/chocolatada/fam-barrientos"
      musicSrc="/chocolatada/fam-barrientos/audio.mp3"
    />
  );
}

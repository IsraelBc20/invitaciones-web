import type { Metadata } from "next";
import InvitationChocolatada from "@/app/components/chocolatada/InvitationChocolatada";

// Invitación de cliente de la Fam. Barrientos (diseño Chocolatada): sin banner
// de demo. La portada usa las decoraciones de /chocolatada-demo/photos.

export const metadata: Metadata = {
  title: "Chocolatada — Fam. Barrientos",
  description: "Te invitamos a nuestra chocolatada navideña",
};

export default function Page() {
  return <InvitationChocolatada />;
}

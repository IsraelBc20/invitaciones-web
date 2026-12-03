import type { Metadata } from "next";
import InvitationChocolatada from "@/app/components/chocolatada/InvitationChocolatada";

export const metadata: Metadata = {
  title: "Invitación Chocolatada | Demo",
  description: "Demo del diseño Chocolatada, una invitación navideña para reuniones familiares.",
};

export default function Page() {
  return <InvitationChocolatada demo />;
}

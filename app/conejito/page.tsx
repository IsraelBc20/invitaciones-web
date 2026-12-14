import type { Metadata } from "next";
import InvitationConejito from "@/app/components/conejito/InvitationConejito";

export const metadata: Metadata = {
  title: "Invitación Conejito | Demo",
  description: "Demo del diseño Conejito, una invitación de baby shower con temática de conejitos.",
};

export default function Page() {
  return <InvitationConejito demo />;
}

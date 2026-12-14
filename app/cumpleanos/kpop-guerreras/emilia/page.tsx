import type { Metadata } from "next";
import InvitationKpop from "@/app/components/kpop-guerreras/InvitationKpop";
import InvitacionNoDisponible from "@/app/components/shared/InvitacionNoDisponible";
import { invitacionInactiva, METADATA_NO_DISPONIBLE } from "@/lib/invitacionesInactivas";

// Invitación REAL del cumpleaños de Emilia (diseño K-Pop Guerreras): sin banner
// de demo, con sus datos reales (FESTEJADA_CLIENTE en el componente y
// VENUE_EMILIA en lib/venue.ts: frente a Women Care, Huaral).

const RUTA = "/cumpleanos/kpop-guerreras/emilia";
const INACTIVA = invitacionInactiva(RUTA);

export const metadata: Metadata = INACTIVA ? METADATA_NO_DISPONIBLE : {
  title: "Emilia cumple 4 años — 27 de Noviembre 2026",
  description: "¡Estás invitado a la fiesta de cumpleaños de Emilia!",
};

export default function Page() {
  // Evento pasado: ver lib/invitacionesInactivas.ts para reactivarla.
  if (INACTIVA) return <InvitacionNoDisponible />;

  return (
    <InvitationKpop
      photosPath="/kpop-guerreras/emilia/photos"
      musicSrc="/kpop-guerreras/emilia/photos/huntrix.mp3"
    />
  );
}

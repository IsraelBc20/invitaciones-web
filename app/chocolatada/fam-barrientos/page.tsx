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

// ─── WhatsApp del botón "CONFIRMAR ASISTENCIA" ───────────────────────────────
// Número: código de país + número, sin "+" ni espacios (+51 944 998 345).
const WHATSAPP_CONFIRMAR = "51944998345";

// Mensaje prellenado, tal cual lo pidió la familia (4 dic 2026). Lleva emojis
// por pedido expreso: es la ÚNICA excepción a la regla del proyecto de no usar
// emojis. Van como códigos Unicode, así el archivo no tiene emojis escritos:
//   \u2764\uFE0F = corazón rojo · \u{1F385} = Papá Noel · \u{1F36B} = chocolate
// El componente lo codifica con encodeURIComponent al armar el enlace.
const MENSAJE_CONFIRMAR =
  "¡Hola Tía! \u2764\uFE0F Gracias por la invitación. Con mucho gusto estaré presente en nuestra chocolatada familiar. ¡Nos vemos! \u{1F385}\u{1F36B}";

export default function Page() {
  return (
    <InvitationChocolatada
      photosPath="/chocolatada/fam-barrientos"
      musicSrc="/chocolatada/fam-barrientos/audio.mp3"
      // La misma hora que dice su seccion-1.png (4 dic 2026: pasó de las 9:00
      // a las 10:00): la cuenta regresiva apunta a esta hora.
      evento={{ iso: "2026-12-20T10:00:00-05:00", hora: "10:00 a.m." }}
      confirmar={{ telefono: WHATSAPP_CONFIRMAR, mensaje: MENSAJE_CONFIRMAR }}
      // Su intro.png tiene el título más arriba que la de la demo (termina en
      // la fila 920 de 1920): el botón sube del 56% al 52%.
      introBotonTop="52%"
      // Botón "Mira nuestros recuerdos" debajo del sobre: lleva al álbum de
      // chocolatadas pasadas (la lista de fotos está en recuerdos/page.tsx).
      recuerdosHref="/chocolatada/fam-barrientos/recuerdos"
    />
  );
}

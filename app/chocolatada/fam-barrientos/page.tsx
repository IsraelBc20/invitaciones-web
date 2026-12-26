import type { Metadata } from "next";
import InvitationChocolatada from "@/app/components/chocolatada/InvitationChocolatada";
import { chocolatadaDesdeDb, type DatosChocolatada } from "@/app/components/chocolatada/datosChocolatada";
import { leerInvitacion } from "@/lib/invitacionDb";
import { VENUE_FAM_BARRIENTOS } from "@/lib/venue";

// Invitación de cliente de la Fam. Barrientos (diseño Chocolatada): sin banner
// de demo. La portada, las secciones en imagen y las postales del sobre salen
// de su propia carpeta; lo decorativo del diseño (sobre, botón, perrito,
// final), de /chocolatada-demo/photos.
//
// Etapa 5A, paso 5 (26 dic 2026): lee sus datos de texto de la fila
// chocolatada/fam-barrientos de la tabla `invitaciones` (migración 005), con
// RESPALDO (abajo) campo por campo: lo que falte o no sea válido en la fila
// sale del código, y sin fila o con Supabase caído la página es la de siempre.
// Cambia: cuenta regresiva, hora del texto alternativo, WhatsApp y mensaje
// del botón de confirmar, y los dos enlaces de Maps. Las imágenes, la música
// y las rutas siguen saliendo del código (etapa 5B). Ver datosChocolatada.ts.

const DISENO = "chocolatada";
const SLUG = "fam-barrientos";

// ISR, igual que /conejito/kai-ming: se regenera en segundo plano como mucho
// cada 60 s, y al guardar en el panel se regenera al instante
// (POST /api/admin/revalidar con esta ruta).
export const revalidate = 60;

// La metadata queda fija (no sale de la base): así el <head> no cambia.
export const metadata: Metadata = {
  title: "Chocolatada — Fam. Barrientos",
  description: "Te invitamos a nuestra chocolatada navideña",
};

// ─── WhatsApp del botón "CONFIRMAR ASISTENCIA" (respaldo) ────────────────────
// Número: código de país + número, sin "+" ni espacios (+51 944 998 345).
const WHATSAPP_CONFIRMAR = "51944998345";

// Mensaje prellenado, tal cual lo pidió la familia (4 dic 2026). Lleva emojis
// por pedido expreso: es una excepción a la regla del proyecto de no usar
// emojis. Van como códigos Unicode, así el archivo no tiene emojis escritos:
//   \u2764\uFE0F = corazón rojo · \u{1F385} = Papá Noel · \u{1F36B} = chocolate
// El componente lo codifica con encodeURIComponent al armar el enlace.
const MENSAJE_CONFIRMAR =
  "¡Hola Tía! \u2764\uFE0F Gracias por la invitación. Con mucho gusto estaré presente en nuestra chocolatada familiar. ¡Nos vemos! \u{1F385}\u{1F36B}";

/** Datos del código: se usan campo por campo si la base no trae uno válido. */
const RESPALDO: DatosChocolatada = {
  // La misma hora que dice su seccion-1.png (4 dic 2026: pasó de las 9:00 a
  // las 10:00): la cuenta regresiva apunta a esta hora.
  evento: { iso: "2026-12-20T10:00:00-05:00", hora: "10:00 a.m." },
  confirmar: { telefono: WHATSAPP_CONFIRMAR, mensaje: MENSAJE_CONFIRMAR },
  // Ficha exacta de Google Maps del cliente y "Cómo llegar" por coordenadas.
  ubicacion: {
    mapsUrl: VENUE_FAM_BARRIENTOS.mapsUrl,
    directionsUrl: VENUE_FAM_BARRIENTOS.directionsUrl,
  },
  // El default del componente.
  familia: ["Fam.", "Barrientos"],
};

export default async function Page() {
  const datos = chocolatadaDesdeDb(await leerInvitacion(DISENO, SLUG), RESPALDO);
  return (
    <InvitationChocolatada
      photosPath="/chocolatada/fam-barrientos"
      musicSrc="/chocolatada/fam-barrientos/audio.mp3"
      familia={datos.familia}
      evento={datos.evento}
      confirmar={datos.confirmar}
      ubicacion={datos.ubicacion}
      // Su intro.png tiene el título más arriba que la de la demo (termina en
      // la fila 920 de 1920): el botón sube del 56% al 52%.
      introBotonTop="52%"
      // Botón "Mira nuestros recuerdos" debajo del sobre: lleva al álbum de
      // chocolatadas pasadas (la lista de fotos está en recuerdos/page.tsx).
      recuerdosHref="/chocolatada/fam-barrientos/recuerdos"
    />
  );
}

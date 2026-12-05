import type { Metadata } from "next";
import GaleriaRecuerdos from "@/app/components/chocolatada/GaleriaRecuerdos";

// Álbum de recuerdos de la Fam. Barrientos (4 dic 2026): fotos de las
// chocolatadas de otros años. Se llega desde el botón "Mira nuestros
// recuerdos", debajo del sobre de la invitación.

export const metadata: Metadata = {
  title: "Nuestros recuerdos — Fam. Barrientos",
  description: "Fotos de nuestras chocolatadas familiares",
};

// ─── FOTOS DEL ÁLBUM ─────────────────────────────────────────────────────────
// Cómo agregar fotos:
//   1. Copiar las fotos a la carpeta
//        public/chocolatada/fam-barrientos/recuerdos/
//      con nombres simples, sin espacios ni tildes: recuerdo1.jpg,
//      recuerdo2.jpg, recuerdo3.jpg... (también sirven .jpeg, .png o .webp).
//   2. Escribir sus nombres en la lista de abajo, entre comillas y separados
//      por comas, EN EL ORDEN en que tienen que aparecer. Por ejemplo:
//        const RECUERDOS: string[] = [
//          "recuerdo1.jpg",
//          "recuerdo2.jpg",
//          "recuerdo3.jpg",
//        ];
//   3. Volver a compilar o desplegar (npm run build / Vercel).
//
// Solo se cargan las fotos de esta lista: una foto que esté en la carpeta pero
// no en la lista no aparece. Si un nombre de la lista no existe en la carpeta,
// esa foto no se muestra (no queda un recuadro roto). Con la lista vacía (o si
// no existe ninguna), la página muestra "Pronto compartiremos nuestros
// recuerdos".
//
// Las miniaturas se sirven achicadas (next/image) y el visor muestra la foto
// original, que es también la que se descarga: conviene subirlas en buena
// resolución (~2000px del lado largo alcanza) para que el zoom se vea nítido.
const RECUERDOS: string[] = [
  // "recuerdo1.jpg",
];

export default function Page() {
  return (
    <GaleriaRecuerdos
      carpeta="/chocolatada/fam-barrientos/recuerdos"
      fotos={RECUERDOS}
      volverHref="/chocolatada/fam-barrientos#recuerdos"
    />
  );
}

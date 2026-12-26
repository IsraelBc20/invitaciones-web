"use client";

// Imágenes editables por slot (Etapa 5B, paso 3 — 26 dic 2026).
//
// Las invitaciones "de imágenes" (Conejito, Chocolatada) aceptan una prop
// opcional `imagenes`: un mapa rol → URL ya resuelto en el servidor (p. ej. la
// URL pública de Supabase Storage). Los roles son los de lib/slotsImagenes.ts.
// Sin mapa, o sin ese rol en el mapa, se usa la URL de public/ de siempre.
//
// En el navegador, si la URL del mapa falla al cargar, la imagen cambia a la
// de public/ (el respaldo). Si no hay mapa (src === respaldo) no se agrega
// ningún manejador: el comportamiento es exactamente el de antes.

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

/** rol → URL de la imagen de ese slot (solo los roles personalizados). */
export type MapaImagenes = Readonly<Partial<Record<string, string>>>;

/** URL del slot: la del mapa si la hay, si no la de public/ (respaldo). */
export function urlSlot(imagenes: MapaImagenes | undefined, rol: string, respaldo: string): string {
  const url = imagenes?.[rol];
  return typeof url === "string" && url !== "" ? url : respaldo;
}

/** URLs distintas, en orden, sin vacías. */
export function cadenaUrls(urls: readonly string[]): string[] {
  return urls.filter((u, i) => u !== "" && urls.indexOf(u) === i);
}

/**
 * next/image con respaldo: si `src` falla, muestra `respaldo` (o el
 * siguiente de la lista, si es una lista). next/image ya re-dispara el
 * onError de un fallo previo a la hidratación (reasigna el src al montar),
 * así que no hace falta revisarlo a mano. Sin otra URL a la que pasar, no se
 * le pone onError (igual que una <Image> común).
 */
export function ImagenConRespaldo({
  src,
  respaldo,
  ...props
}: Omit<ImageProps, "src" | "onError"> & { src: string; respaldo: string | readonly string[] }) {
  const cadena = cadenaUrls([src, ...(typeof respaldo === "string" ? [respaldo] : respaldo)]);
  // Se guardan las URLs que fallaron: si después llega otro src, se prueba.
  const [fallidas, setFallidas] = useState<readonly string[]>([]);
  const actual = cadena.find((u) => !fallidas.includes(u)) ?? cadena[cadena.length - 1];
  const hayOtra = cadena.indexOf(actual) < cadena.length - 1;
  return (
    // eslint-disable-next-line jsx-a11y/alt-text -- el alt viene en props
    <Image
      {...props}
      src={actual}
      onError={hayOtra ? () => setFallidas((f) => [...f, actual]) : undefined}
    />
  );
}

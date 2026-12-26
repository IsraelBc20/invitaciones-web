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

/**
 * next/image con respaldo: si `src` falla, muestra `respaldo`. next/image
 * ya re-dispara el onError de un fallo previo a la hidratación (reasigna el
 * src al montar), así que no hace falta revisarlo a mano.
 */
export function ImagenConRespaldo({
  src,
  respaldo,
  ...props
}: Omit<ImageProps, "src" | "onError"> & { src: string; respaldo: string }) {
  // Se guarda QUÉ src falló: si después llega otro src, se vuelve a probar.
  const [fallida, setFallida] = useState<string | null>(null);
  const actual = fallida === src ? respaldo : src;
  const conRespaldo = actual !== respaldo;
  return (
    // eslint-disable-next-line jsx-a11y/alt-text -- el alt viene en props
    <Image
      {...props}
      src={actual}
      onError={conRespaldo ? () => setFallida(src) : undefined}
    />
  );
}

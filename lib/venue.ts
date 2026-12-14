// Dirección del local, compartida por los tres diseños.
//
// Regla (9 sep 2026): las DEMOS nunca muestran la dirección real de los novios.
// Son páginas públicas del catálogo, así que usan un placeholder genérico y sus
// mapas apuntan a la Plaza de Armas de Lima. La dirección real solo aparece en
// las rutas de cliente (`/<diseño>/<cliente>`), que se renderizan sin la prop
// `demo`.
//
// Vive en lib/ y no en cada componente porque antes estaba triplicada y derivó:
// oliva y playa decían "Norte 404" mientras tortuga-tropical decía "Norte 402"
// (detectado el 9 sep 2026). El número bueno es el 402.

export interface Venue {
  /** Calle y número, sin ciudad. */
  street: string;
  /** Ciudad; se muestra sola en la tarjeta de fecha de oliva y tortuga. */
  city: string;
  /** "Calle 123 - Ciudad", el formato de una línea que usan playa y tortuga. */
  line: string;
  /** "lat,lng" para los enlaces de Google Maps ("" si se busca por nombre). */
  coords: string;
  /** Botón "Ver en Google Maps" / "Ver en maps". */
  mapsUrl: string;
  /** Botón "Cómo llegar". */
  directionsUrl: string;
  /** `src` del iframe del mapa. */
  embedUrl: string;
}

function venue(street: string, city: string, coords: string): Venue {
  return {
    street,
    city,
    line: `${street} - ${city}`,
    coords,
    mapsUrl: `https://www.google.com/maps?q=${coords}`,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${coords}`,
    embedUrl: `https://maps.google.com/maps?q=${coords}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
  };
}

/** Local real de la boda de Israel & Marisol. Solo en rutas de cliente. */
export const VENUE_REAL = venue(
  "Av. Circunvalación Norte 402",
  "Huaral",
  "-11.489522,-77.206264",
);

/**
 * Local de las demos: la Plaza de Armas de Lima, en el texto y en los mapas
 * (12 nov 2026; antes el texto era el placeholder "Av. Sin Nombre 123").
 */
export const VENUE_DEMO = venue(
  "Plaza de Armas",
  "Lima",
  "-12.045833,-77.030278",
);

/**
 * Local del cumpleaños de Emilia (K-Pop Guerreras), frente al Consultorio
 * Obstétrico Women Care en Huaral (25 oct 2026; antes, Plaza de Armas de
 * Huaral). Coordenadas sacadas del link de Google Maps del cliente. No
 * confundir con -11.489522,-77.206264, que es el local de la boda (VENUE_REAL).
 */
const EMILIA_COORDS = "-11.5036841,-77.2145275";
export const VENUE_EMILIA: Venue = {
  street: "Frente al Consultorio Obstétrico Women Care",
  city: "Huaral",
  line: "Frente al Consultorio Obstétrico Women Care - Huaral",
  coords: EMILIA_COORDS,
  mapsUrl: `https://www.google.com/maps?q=${EMILIA_COORDS}`,
  directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${EMILIA_COORDS}`,
  embedUrl: `https://maps.google.com/maps?q=${EMILIA_COORDS}&output=embed`,
};

/**
 * Local del diseño Qori (16 nov 2026): la Plaza de Armas del Cusco. Es un lugar
 * público, así que lo muestra también la demo /qori en vez de VENUE_DEMO (Lima):
 * el diseño entero es de temática cusqueña.
 */
export const VENUE_CUSCO = venue(
  "Plaza de Armas",
  "Cusco",
  "-13.516667,-71.978889",
);

/**
 * Local de la chocolatada de la Fam. Barrientos (Chocolatada, 3 dic 2026).
 * "Ver en maps" abre la ficha exacta de Google Maps que pasó el cliente
 * (Av. Las Palmeras 161, Huaral) y "Cómo llegar" usa las coordenadas de esa
 * ficha. OJO: seccion-3.png dice "Av. Las Palmeras 156"; el número del texto
 * no coincide con el de la ficha (pendiente de confirmar con el cliente).
 */
const BARRIENTOS_COORDS = "-11.5019398,-77.2323639";
export const VENUE_FAM_BARRIENTOS: Venue = {
  street: "Av. Las Palmeras 161",
  city: "Huaral",
  line: "Av. Las Palmeras 161 - Huaral",
  coords: BARRIENTOS_COORDS,
  mapsUrl:
    "https://www.google.com/maps/place/Av.+Las+Palmeras+161,+Huaral+15202/@-11.5019345,-77.2349388,17z/data=!3m1!4b1!4m6!3m5!1s0x91068a31c93479c3:0x474829f8a1acab3c!8m2!3d-11.5019398!4d-77.2323639!16s%2Fg%2F11h_469t8n",
  directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${BARRIENTOS_COORDS}`,
  embedUrl: `https://maps.google.com/maps?q=${BARRIENTOS_COORDS}&output=embed`,
};

/**
 * Elige la dirección según la prop `demo` de la invitación. `real` es el local
 * del cliente; por defecto el de la boda, los cumpleaños pasan el suyo.
 */
export function venueFor(demo: boolean, real: Venue = VENUE_REAL): Venue {
  return demo ? VENUE_DEMO : real;
}

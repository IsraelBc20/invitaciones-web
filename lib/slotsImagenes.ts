// ═══════════════════════════════════════════════════════════════════════════
// Catálogo de slots de imágenes editables (Etapa 5B, paso 2 — 26 dic 2026)
//
// Por cada diseño "de imágenes" que admite cambiar sus imágenes desde el
// panel, la lista de sus SLOTS: cada espacio de la invitación que se puede
// reemplazar, con las reglas que tiene que cumplir el archivo subido.
//
// SOLO DATOS. Todavía no lo importa ningún componente, página ni endpoint:
// no cambia nada de lo que se ve. Lo usarán el endpoint de subida (validar
// rol, tipo, peso y dimensiones) y el panel (mostrar los slots).
//
// Relación con la base (supabase/migrations/006_imagenes_invitaciones.sql):
//   - `rol` es la columna `rol` de `invitacion_imagenes` (una fila por
//     invitación y rol). Formato: minúsculas, números y guiones; la tabla lo
//     valida con ^[a-z0-9]+(-[a-z0-9]+)*$ (y aquí lo comprueba ROL_VALIDO).
//   - Sin fila para un rol, la invitación usa su imagen de respaldo (la de
//     public/, la de hoy): ver `respaldoDe`.
//
// Medidas (26 dic 2026): medidas con sharp sobre los archivos reales de
// public/. Se exigen EXACTAS al subir (decisión del usuario): si un PNG del
// diseño se re-exporta con otro tamaño, actualizar aquí también.
//
// Para agregar un diseño:
//   1. Agregar su id a `DisenoConImagenes` y una entrada a `SLOTS_IMAGENES`
//      con sus slots (medir los archivos reales).
//   2. Si alguna invitación de cliente usa archivos propios (su photosPath),
//      agregarlos a `RESPALDOS_POR_INVITACION`.
//   3. El id del diseño tiene que ser el mismo de la columna `diseno` de la
//      tabla `invitaciones`.
//
// Fuera del catálogo POR AHORA (futuro):
//   - Conejito: el video de la intro (intro.mp4) y su póster (intro-poster.jpg),
//     y la música (conejito.mp3).
//   - Chocolatada: la música (audio.mp3 / music.mp3), el álbum de recuerdos
//     (recuerdos/*.jpeg), y las piezas fijas del diseño que no son de cada
//     familia: sobre (sobre-atras.png, sobre-frente.png), botón confirmar
//     (boton-pildora.png, boton-perrito.png) y final.png.
// ═══════════════════════════════════════════════════════════════════════════

/** Formatos que se aceptan al subir (el bucket `invitaciones` admite estos tres). */
export type TipoImagen = "image/png" | "image/jpeg" | "image/webp";

export type SlotImagen = {
  /** Identificador; coincide con `invitacion_imagenes.rol`. */
  rol: string;
  /** Nombre legible para el panel. */
  etiqueta: string;
  /**
   * Imagen que usa hoy el diseño (la demo y las invitaciones sin archivos
   * propios), ruta pública desde public/. null = hoy no hay imagen y el
   * componente muestra su propio sustituto. Las invitaciones con archivos
   * propios tienen su respaldo en RESPALDOS_POR_INVITACION.
   */
  respaldo: string | null;
  /** Ancho exacto exigido, en px. */
  ancho: number;
  /** Alto exacto exigido, en px. */
  alto: number;
  /**
   * Formatos aceptados al subir. Los slots con transparencia no aceptan JPEG
   * (JPEG no tiene canal alfa: el fondo transparente saldría negro o blanco).
   */
  tiposPermitidos: readonly TipoImagen[];
  /**
   * Peso máximo del ARCHIVO ORIGINAL que se sube, en bytes (lo que se guarda
   * es la versión WebP, más liviana). Nunca más que el límite del bucket
   * (10 MB, migración 006).
   */
  bytesMax: number;
  /**
   * true: se guarda en WebP SIN pérdida (los QR: un módulo borroso puede
   * hacer que no se lea). false: WebP con pérdida, calidad ~85.
   */
  sinPerdida: boolean;
  /** La imagen tiene zonas transparentes que hay que conservar. */
  transparente: boolean;
};

export type DisenoConImagenes = "conejito" | "chocolatada";

// ─── Constantes ─────────────────────────────────────────────────────────────

const MB = 1024 * 1024;

/** Límite del bucket `invitaciones` (file_size_limit de la migración 006). */
export const BYTES_MAX_BUCKET = 10 * MB;

const CON_JPEG: readonly TipoImagen[] = ["image/png", "image/jpeg", "image/webp"];
const SIN_JPEG: readonly TipoImagen[] = ["image/png", "image/webp"];

/** Mismo formato que valida la tabla en `rol`. */
export const ROL_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Carpetas de los assets de hoy (las mismas que usan los componentes).
const CONEJITO_PHOTOS = "/babyshower/conejito-demo/photos";
const CHOCOLATADA_DEMO = "/chocolatada-demo/photos";

// ─── Conejito (baby shower) ─────────────────────────────────────────────────
// Las 6 secciones y el botón son compartidos por la demo y los clientes
// (todos cargan de conejito-demo/photos). El QR es de cada invitación.

const SLOTS_CONEJITO: readonly SlotImagen[] = [
  // conejito1..6.png: 1080x1920, PNG opacos. Pesan hoy 1,1-2,5 MB.
  ...[1, 2, 3, 4, 5, 6].map(
    (n): SlotImagen => ({
      rol: `seccion-${n}`,
      etiqueta: `Sección ${n}`,
      respaldo: `${CONEJITO_PHOTOS}/conejito${n}.png`,
      ancho: 1080,
      alto: 1920,
      tiposPermitidos: CON_JPEG,
      bytesMax: 8 * MB,
      sinPerdida: false,
      transparente: false,
    }),
  ),
  {
    // boton-modal.png: 773x209, con transparencia alrededor del botón.
    rol: "boton-modal",
    etiqueta: "Botón de la alcancía (sección 4)",
    respaldo: `${CONEJITO_PHOTOS}/boton-modal.png`,
    ancho: 773,
    alto: 209,
    tiposPermitidos: SIN_JPEG,
    bytesMax: 3 * MB,
    sinPerdida: false,
    transparente: true,
  },
  {
    // QR de Yape del modal. La demo no tiene (muestra el recuadro "Aquí va el
    // QR de Yape"); medida tomada del de kai-ming: 1080x1080.
    rol: "qr-yape",
    etiqueta: "QR de Yape (alcancía)",
    respaldo: null,
    ancho: 1080,
    alto: 1080,
    tiposPermitidos: CON_JPEG,
    bytesMax: 4 * MB,
    sinPerdida: true,
    transparente: false,
  },
];

// ─── Chocolatada (evento navideño) ──────────────────────────────────────────
// Medidas exigidas = las de la Fam. Barrientos (alta resolución, las que se
// ven hoy en producción y las que usa PROPORCION del componente). OJO: las de
// la demo son versiones chicas (seccion-1 435x615, seccion-2 445x659,
// seccion-3 453x347): sirven de respaldo, pero no se exige subir a ese tamaño.

/** Medida única exigida a las postales nuevas (ver postal-1..5). */
const POSTAL_ANCHO = 1080;
const POSTAL_ALTO = 788;

const SLOTS_CHOCOLATADA: readonly SlotImagen[] = [
  {
    // intro.png: 1080x1920 opaca (demo y familia, mismo tamaño). OJO: el
    // botón "Abrir invitación" va encima en `introBotonTop` (56% demo, 52%
    // familia): una portada nueva tiene que dejar libre esa zona.
    rol: "portada",
    etiqueta: "Portada (pantalla de entrada)",
    respaldo: `${CHOCOLATADA_DEMO}/intro.png`,
    ancho: 1080,
    alto: 1920,
    tiposPermitidos: CON_JPEG,
    bytesMax: 8 * MB,
    sinPerdida: false,
    transparente: false,
  },
  {
    rol: "seccion-1",
    etiqueta: "Sección 1 (invitación, fecha y hora)",
    respaldo: `${CHOCOLATADA_DEMO}/seccion-1.png`,
    ancho: 1366,
    alto: 1928,
    tiposPermitidos: SIN_JPEG,
    bytesMax: 8 * MB,
    sinPerdida: false,
    transparente: true,
  },
  {
    rol: "seccion-2",
    etiqueta: "Sección 2 (información importante)",
    respaldo: `${CHOCOLATADA_DEMO}/seccion-2.png`,
    ancho: 1080,
    alto: 1600,
    tiposPermitidos: SIN_JPEG,
    bytesMax: 8 * MB,
    sinPerdida: false,
    transparente: true,
  },
  {
    // Los botones de Maps van encima, en el hueco crema a la derecha de la
    // señora (posiciones en % de la imagen): una imagen nueva tiene que
    // respetar ese hueco.
    rol: "seccion-3",
    etiqueta: "Sección 3 (ubicación)",
    respaldo: `${CHOCOLATADA_DEMO}/seccion-3.png`,
    ancho: 1439,
    alto: 1101,
    tiposPermitidos: SIN_JPEG,
    bytesMax: 8 * MB,
    sinPerdida: false,
    transparente: true,
  },
  {
    // "La fecha se acerca": el contador y el botón confirmar van encima
    // (posiciones medidas sobre esta imagen). La demo no tiene: muestra un
    // marco genérico en CSS (FondoFechaGenerico).
    rol: "seccion-4",
    etiqueta: "Sección 4 (la fecha se acerca)",
    respaldo: null,
    ancho: 1155,
    alto: 1600,
    tiposPermitidos: SIN_JPEG,
    bytesMax: 8 * MB,
    sinPerdida: false,
    transparente: true,
  },
  {
    // Marco de cada postal del sobre (el hueco de la foto está medido en %).
    // La demo no tiene: dibuja un marco crema liso.
    rol: "fondo-foto",
    etiqueta: "Marco de las postales",
    respaldo: null,
    ancho: 998,
    alto: 768,
    tiposPermitidos: SIN_JPEG,
    bytesMax: 2 * MB,
    sinPerdida: false,
    transparente: true,
  },
  // Postales del sobre (foto1..foto5.png). En la postal se muestran con
  // object-fit: cover (se recortan los costados) y en el visor enteras. La
  // demo no tiene fotos (muestra "Foto de ejemplo").
  //
  // Medida ÚNICA para las 5 (decisión del usuario, 26 dic 2026): 1080x788, la
  // proporción del hueco del marco (~1,37). Solo se exige a lo que se suba
  // nuevo. Las postales actuales de la Fam. Barrientos tienen otras medidas
  // (foto1 1080x805, foto2 1080x796, foto3 1080x608, foto4 1024x674, foto5
  // 1153x717) y siguen sirviendo de respaldo igual.
  ...[1, 2, 3, 4, 5].map(
    (n): SlotImagen => ({
      rol: `postal-${n}`,
      etiqueta: `Postal ${n} (foto del sobre)`,
      respaldo: null,
      ancho: POSTAL_ANCHO,
      alto: POSTAL_ALTO,
      tiposPermitidos: CON_JPEG,
      bytesMax: 6 * MB,
      sinPerdida: false,
      transparente: false,
    }),
  ),
];

// ─── Catálogo ───────────────────────────────────────────────────────────────

export const SLOTS_IMAGENES: Readonly<Record<DisenoConImagenes, readonly SlotImagen[]>> = {
  conejito: SLOTS_CONEJITO,
  chocolatada: SLOTS_CHOCOLATADA,
};

/**
 * Respaldo propio de las invitaciones de cliente que hoy cargan archivos de su
 * propia carpeta (photosPath) en vez de los del diseño. Clave: "diseno/slug".
 * Manda sobre `respaldo` del slot. Un respaldo puede no tener la medida
 * exigida (las postales de fam-barrientos): la medida es solo para subir.
 */
export const RESPALDOS_POR_INVITACION: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "conejito/kai-ming": {
    "qr-yape": "/babyshower/conejito/kai-ming/qr-yape.png",
  },
  "chocolatada/fam-barrientos": {
    portada: "/chocolatada/fam-barrientos/intro.png",
    "seccion-1": "/chocolatada/fam-barrientos/seccion-1.png",
    "seccion-2": "/chocolatada/fam-barrientos/seccion-2.png",
    "seccion-3": "/chocolatada/fam-barrientos/seccion-3.png",
    "seccion-4": "/chocolatada/fam-barrientos/seccion-4.png",
    "fondo-foto": "/chocolatada/fam-barrientos/fondo-foto.png",
    "postal-1": "/chocolatada/fam-barrientos/foto1.png",
    "postal-2": "/chocolatada/fam-barrientos/foto2.png",
    "postal-3": "/chocolatada/fam-barrientos/foto3.png",
    "postal-4": "/chocolatada/fam-barrientos/foto4.png",
    "postal-5": "/chocolatada/fam-barrientos/foto5.png",
  },
};

// ─── Ayudas ─────────────────────────────────────────────────────────────────

/** true si el diseño admite imágenes editables. */
export function disenoConImagenes(diseno: string): diseno is DisenoConImagenes {
  return Object.prototype.hasOwnProperty.call(SLOTS_IMAGENES, diseno);
}

/** Slots del diseño (lista vacía si no admite imágenes editables). */
export function slotsDe(diseno: string): readonly SlotImagen[] {
  return disenoConImagenes(diseno) ? SLOTS_IMAGENES[diseno] : [];
}

/** El slot `rol` del diseño, o null si no existe (lista blanca para subir). */
export function slotDe(diseno: string, rol: string): SlotImagen | null {
  return slotsDe(diseno).find((s) => s.rol === rol) ?? null;
}

/**
 * Imagen de respaldo de un slot para una invitación: la propia de la
 * invitación si la tiene, si no la del diseño, o null si no hay ninguna.
 */
export function respaldoDe(diseno: string, slug: string, rol: string): string | null {
  const propia = RESPALDOS_POR_INVITACION[`${diseno}/${slug}`]?.[rol];
  if (propia) return propia;
  return slotDe(diseno, rol)?.respaldo ?? null;
}

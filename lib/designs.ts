// Configuración central de los diseños del catálogo.
// Para agregar un diseño nuevo: crear su ruta en app/<id>/ y añadir un objeto aquí.

export interface Design {
  id: string;
  nombre: string;
  descripcion: string;
  ruta: string;
  /** null en los diseños sin galería de invitados (p. ej. cumpleaños). */
  galeriaRuta: string | null;
  disponible: boolean;
  colores: string[];
  tags: string[];
  categoria: Categoria;
  /**
   * Screenshot de la portada para el celular del catálogo (ruta en public/).
   * Sin él, el celular muestra colores[0] con el nombre del diseño.
   */
  preview?: string;
}

/**
 * Id interno de la categoría. NO renombrar los ids: los usan PRECIOS, los
 * enlaces /?categoria=<id> y el código. Lo que ve el cliente es `label`.
 */
export type Categoria = "boda" | "cumpleanos" | "baby-shower" | "evento";

/**
 * Categorías del catálogo en el orden en que se muestran (pestañas, secciones
 * y footer). Una categoría sin diseños se muestra como "Próximamente" sola.
 */
export const CATEGORIAS: { id: Categoria; label: string }[] = [
  { id: "boda", label: "Matrimonio" },
  { id: "cumpleanos", label: "Cumpleaños" },
  { id: "baby-shower", label: "Baby Shower" },
  { id: "evento", label: "Eventos" },
];

export function esCategoria(valor: unknown): valor is Categoria {
  return CATEGORIAS.some((c) => c.id === valor);
}

/** Precio en soles por categoría; `antes` se muestra tachado. */
export const PRECIOS: Record<Categoria, { precio: number; antes?: number }> = {
  boda: { precio: 89, antes: 109 },
  cumpleanos: { precio: 59 },
  "baby-shower": { precio: 60 },
  // Provisorio (2 dic 2026): mismo precio que cumpleaños hasta definirlo.
  evento: { precio: 59 },
};

export const designs: Design[] = [
  {
    id: "oliva",
    nombre: "Oliva Elegante",
    descripcion:
      "Invitación ilustrada de jardín: arco florido, casita entre el pasto, itinerario con luces, código de vestimenta por colores, reserva por WhatsApp y música de fondo.",
    ruta: "/oliva",
    galeriaRuta: "/oliva/galeria",
    preview: "/catalogo/oliva.png",
    disponible: true,
    colores: ["#2d5a1b", "#f5e6c8", "#c4714a"],
    tags: ["Boda Civil", "Romántico", "Con música"],
    categoria: "boda",
  },
  {
    id: "playa",
    nombre: "Playa Tropical",
    descripcion:
      "Recuerdos junto al mar estilo scrapbook: fotos a página completa con cintas washi, cuenta regresiva, QR de Yape y galería de fotos para invitados.",
    ruta: "/playa",
    galeriaRuta: "/playa/galeria",
    disponible: true,
    colores: ["#6f8f9d", "#f6f2ee", "#304c3a"],
    tags: ["Boda", "Playa", "Tropical"],
    categoria: "boda",
  },
  {
    id: "tortuga-tropical",
    nombre: "Tortuga Tropical",
    descripcion:
      "Brisa marina en azul petróleo y coral: tortuguitas, cuenta regresiva, itinerario ilustrado, QR de Yape y galería de fotos y videos para invitados.",
    ruta: "/tortuga-tropical",
    galeriaRuta: "/tortuga-tropical/galeria",
    preview: "/catalogo/tortuga-tropical.png",
    disponible: true,
    colores: ["#02536f", "#faf3eb", "#f56646"],
    tags: ["Boda Civil", "Playa", "Tropical"],
    categoria: "boda",
  },
  {
    id: "cabo-azul",
    nombre: "Cabo Azul",
    descripcion:
      "Scrapbook náutico en crema y azul: polaroids con clip, conchas y sellos postales dibujados a mano, cuenta regresiva sobre acuarela y galería de fotos y videos para invitados.",
    ruta: "/cabo-azul",
    galeriaRuta: "/cabo-azul/galeria",
    preview: "/catalogo/cabo-azul.png",
    disponible: true,
    colores: ["#007caf", "#f5ede7", "#cfe3ec"],
    tags: ["Boda Civil", "Playa", "Scrapbook"],
    categoria: "boda",
  },
  {
    id: "kpop-guerreras",
    nombre: "K-Pop Guerreras",
    descripcion: "Invitación de cumpleaños infantil con temática K-pop brillante y colorida.",
    // Los cumpleaños viven bajo /cumpleanos/<id> y no tienen galería.
    ruta: "/cumpleanos/kpop-guerreras",
    galeriaRuta: null,
    preview: "/catalogo/kpop-guerreras.png",
    disponible: true,
    colores: ["#6b0fa8", "#e91e8c", "#1a1a2e", "#f5d800"],
    tags: ["Cumpleaños", "Infantil", "K-pop"],
    categoria: "cumpleanos",
  },
  {
    id: "qori",
    nombre: "Qori",
    descripcion: "Invitación de boda con alma andina. Qori significa oro en quechua.",
    ruta: "/qori",
    galeriaRuta: "/qori/galeria",
    disponible: true,
    colores: ["#8B1A1A", "#C9A84C", "#2C4A1E", "#F5E6C8", "#1A0A00"],
    tags: ["Bodas", "Cusco", "Andino"],
    categoria: "boda",
  },
  {
    id: "chosas",
    nombre: "Chosas",
    descripcion: "Invitación de boda estilo revista de lujo. Elegante, paginada y memorable.",
    ruta: "/chosas",
    galeriaRuta: "/chosas/galeria",
    disponible: true,
    colores: ["#1B3A6B", "#D4698A", "#B8963E", "#FAFAF8", "#1A1A1A"],
    tags: ["Bodas", "Revista", "Lujo"],
    categoria: "boda",
  },
  {
    id: "chocolatada",
    nombre: "Chocolatada Familiar",
    descripcion: "Invitación navideña para reuniones familiares. Cálida y festiva.",
    ruta: "/chocolatada",
    galeriaRuta: null,
    disponible: true,
    colores: ["#1B3A2B", "#FFF4E8", "#C62828", "#2E7D32"],
    tags: ["Navidad", "Familiar", "Fiestas"],
    categoria: "evento",
  },
  {
    id: "conejito",
    nombre: "Conejito",
    descripcion: "Invitación de baby shower tierna, con temática de conejitos.",
    ruta: "/conejito",
    galeriaRuta: null,
    preview: "/catalogo/conejito.png",
    disponible: true,
    colores: ["#4A7C9B", "#FEF4ED", "#6B3B14", "#8DB36B"],
    tags: ["Baby Shower", "Conejitos", "Infantil"],
    categoria: "baby-shower",
  },
  // Futuros diseños se agregan aquí:
];

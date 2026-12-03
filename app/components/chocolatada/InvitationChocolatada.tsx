"use client";

// Diseño "Chocolatada" (2 dic 2026): invitación navideña para reuniones
// familiares. Portada (Gate) armada con HTML; al abrirla, las secciones 1 y 2
// son imágenes completas diseñadas por el usuario (seccion-1.png con el
// reproductor encima, y seccion-2.png sola).

import { useEffect, useRef, useState } from "react";
import { useMusic } from "@/app/components/shared/useMusic";
import { Snowflake } from "lucide-react";
import WhatsAppButton from "@/app/components/shared/WhatsAppButton";
import { venueFor, VENUE_FAM_BARRIENTOS } from "@/lib/venue";

const WHATSAPP = "51993092110";
const DEMO_PHOTOS_PATH = "/chocolatada-demo/photos";
const DESIGN_ID = "chocolatada";
export const MUSIC_SRC = "/chocolatada-demo/music.mp3";

// Paleta
const CREAM = "#FFF4E8";
const GREEN = "#2E7D32";
const GREEN_DARK = "#1B3A2B";
const RED = "#C62828";
const GOLD = "#C9A04C";
// Crema de las ondas, el centro del disco y el texto del reproductor.
const FRAME = "#FFF5EA";
// Verde detrás de las imágenes de sección: asoma por los bordes transparentes
// de seccion-1.png y seccion-2.png.
const SECTION_GREEN = "#163E33";
// Franja verde entre una sección de imagen y la siguiente (3 dic 2026: criterio
// para todas las secciones de imagen desde la 3 en adelante).
const SECTION_GAP = "clamp(32px, 10vw, 48px)";

const TITLE_FONT = '"ClickerScript", cursive';
const BUTTON_FONT = '"Lathusca", "ClickerScript", serif';
const SERIF_FONT = '"Cormorant Garamond", Georgia, serif';

// Doble trazo verde-rojo del título de la portada: la sombra roja desplazada
// asoma abajo a la derecha y un filo fino arriba a la izquierda.
const TITLE_SHADOW = `3px 3px 0 ${RED}, 2px 2px 0 ${RED}, -1px -1px 0 ${RED}`;

// Aire entre la guirnalda y el título de la portada (2 dic 2026: estaba
// pegado). La señora resta este mismo valor de su alto máximo.
const GATE_GAP = "clamp(20px, 6svh, 64px)";

// guirnalda-superior.png mide 1366x651: su alto es el 47,7% del ancho.
const GUIRNALDA_RATIO = 651 / 1366;

// ─── Banner de demo (solo /chocolatada) ──────────────────────────────────────

function DemoBanner() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    "¡Hola! Me gusta el diseño Chocolatada y quiero una invitación como esta."
  )}`;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        margin: "0 auto",
        maxWidth: 430,
        zIndex: 110,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        padding: "10px 40px 10px 14px",
        background: "rgba(27, 58, 43, 0.92)",
        backdropFilter: "blur(8px)",
        color: CREAM,
        fontFamily: "system-ui, sans-serif",
        fontSize: 12,
        letterSpacing: "0.03em",
      }}
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <Snowflake size={14} color={GOLD} aria-hidden="true" />
        Esta es una demo — ¿Te gusta este diseño?
      </span>
      <WhatsAppButton href={waLink} compact />
      <button
        onClick={() => setVisible(false)}
        aria-label="Cerrar aviso de demo"
        style={{
          position: "absolute",
          right: 8,
          top: "50%",
          transform: "translateY(-50%)",
          background: "transparent",
          border: 0,
          color: CREAM,
          fontSize: 18,
          lineHeight: 1,
          cursor: "pointer",
          padding: 12,
        }}
      >
        ×
      </button>
    </div>
  );
}

// ─── Portada / Gate ──────────────────────────────────────────────────────────

// Awesome-Lathusca es una versión demo: todas sus letras con tilde (á, é,
// ó, ñ...) son un recuadro de relleno. La tilde se dibuja con CSS encima de la
// vocal sin acento, que sí trae.
function ConTilde({ vocal }: { vocal: string }) {
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {vocal}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "50%",
          top: "-0.08em",
          width: "0.09em",
          height: "0.3em",
          borderRadius: "0.05em",
          background: "currentColor",
          transform: "translateX(-20%) rotate(38deg)",
        }}
      />
    </span>
  );
}

function Gate({ familia, onOpen }: { familia: [string, string]; onOpen: () => void }) {
  return (
    <section
      aria-label="Portada"
      style={{
        // Fija a la pantalla (2 dic 2026): con position relative el <body>
        // (min-height: 100vh en globals.css) estiraba el contenedor por
        // encima de 100svh y en el celular la portada se deslizaba y dejaba
        // ver crema vacío debajo de la señora. Además, mientras está cerrada,
        // InvitationChocolatada bloquea el scroll de html y body.
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        margin: "0 auto",
        width: "100%",
        maxWidth: 430,
        height: "100svh",
        overflow: "hidden",
        overscrollBehavior: "none",
        touchAction: "none",
        background: CREAM,
      }}
    >
      {/* Fondo crema con copos (ya vienen en el PNG) */}
      <img
        src={`${DEMO_PHOTOS_PATH}/fondo1.png`}
        alt=""
        aria-hidden="true"
        draggable={false}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />

      {/* Guirnalda pegada al borde superior */}
      <img
        src={`${DEMO_PHOTOS_PATH}/guirnalda-superior.png`}
        alt=""
        aria-hidden="true"
        draggable={false}
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "auto", zIndex: 1 }}
      />

      {/* Señora cocinando con el bulldog: esquina inferior derecha. Es parte
          del diseño, así que sale siempre de la carpeta del demo. Se dimensiona
          por alto y nunca sube más allá del botón (guirnalda + título + botón
          ocupan ~47,7% del ancho + GATE_GAP + 230px desde arriba; se dejan
          10px más de aire). */}
      <img
        src={`${DEMO_PHOTOS_PATH}/portada-cocina.png`}
        alt="Señora preparando chocolate caliente junto a su bulldog"
        draggable={false}
        style={{
          position: "absolute",
          right: 0,
          bottom: 0,
          height: `min(54svh, 540px, calc(100svh - min(100vw, 430px) * ${GUIRNALDA_RATIO} - ${GATE_GAP} - 240px))`,
          width: "auto",
          maxWidth: "82%",
          objectFit: "contain",
          objectPosition: "right bottom",
          zIndex: 1,
        }}
      />

      {/* Título + botón, justo debajo de la guirnalda */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: `calc(min(100vw, 430px) * ${GUIRNALDA_RATIO} + ${GATE_GAP})`,
          paddingInline: 16,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: TITLE_FONT,
            fontWeight: "normal",
            fontSize: "clamp(58px, 18vw, 80px)",
            lineHeight: 0.95,
            color: GREEN,
            textAlign: "center",
            textShadow: TITLE_SHADOW,
          }}
        >
          <span style={{ display: "block" }}>{familia[0]}</span>
          <span style={{ display: "block" }}>{familia[1]}</span>
        </h1>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 22 }}>
          <Snowflake size={26} color={GOLD} strokeWidth={1.8} aria-hidden="true" />
          <button
            type="button"
            onClick={onOpen}
            style={{
              fontFamily: BUTTON_FONT,
              fontSize: "clamp(17px, 4.8vw, 21px)",
              letterSpacing: "0.04em",
              color: CREAM,
              background: GREEN_DARK,
              border: 0,
              borderRadius: 14,
              padding: "12px 26px",
              cursor: "pointer",
              boxShadow: "0 6px 16px rgba(27, 58, 43, 0.28)",
            }}
          >
            <span aria-hidden="true">
              Abrir invitaci
              <ConTilde vocal="o" />n
            </span>
            <span className="sr-only">Abrir invitación</span>
          </button>
        </div>
      </div>
    </section>
  );
}

// ─── Utilidades ──────────────────────────────────────────────────────────────

/** true si el archivo existe (HEAD). Sin music.mp3 el reproductor no hace nada. */
function useFileAvailable(src: string) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch(src, { method: "HEAD" })
      .then((r) => {
        const type = r.headers.get("content-type") ?? "";
        if (alive) setOk(r.ok && !type.includes("text/html"));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [src]);
  return ok;
}

// ─── Reproductor (encima de la sección 1) ────────────────────────────────────

const CHOCO_CSS = `
@keyframes choco-spin { to { transform: rotate(360deg); } }
@keyframes choco-wave { 0%, 100% { transform: scaleY(0.45); } 50% { transform: scaleY(1); } }
.choco-disc { animation: choco-spin 3.2s linear infinite; animation-play-state: paused; }
.choco-wave rect { transform-box: fill-box; transform-origin: center; }
.choco-playing .choco-disc { animation-play-state: running; }
.choco-playing .choco-wave rect { animation: choco-wave 0.9s ease-in-out infinite; }
.choco-player:focus-visible { outline: 2px solid ${RED}; outline-offset: 4px; border-radius: 12px; }
@media (prefers-reduced-motion: reduce) {
  .choco-disc, .choco-playing .choco-wave rect { animation: none; }
  .choco-tira { transition: none !important; }
}
`;

// Alturas de las barras de la onda (de afuera hacia el disco).
const ONDA = [6, 12, 20, 9, 26, 16, 32, 14, 22, 10];

function Onda({ lado }: { lado: "izq" | "der" }) {
  const barras = lado === "izq" ? ONDA : [...ONDA].reverse();
  return (
    <svg className="choco-wave" width="66" height="32" viewBox="0 0 82 40" aria-hidden="true">
      {barras.map((h, i) => (
        <rect
          key={i}
          x={i * 8 + 1}
          y={20 - h / 2}
          width="4"
          height={h}
          rx="2"
          fill={FRAME}
          style={{ animationDelay: `${(i % 5) * 0.12}s` }}
        />
      ))}
    </svg>
  );
}

function Vinilo({ size }: { size: number }) {
  return (
    <svg className="choco-disc" width={size} height={size} viewBox="0 0 78 78" aria-hidden="true" style={{ display: "block" }}>
      <circle cx="39" cy="39" r="38" fill="#141414" />
      {[33, 28, 23].map((r) => (
        <circle key={r} cx="39" cy="39" r={r} fill="none" stroke="#2c2c2c" strokeWidth="1" />
      ))}
      {/* brillo */}
      <path d="M14 22 A30 30 0 0 1 30 10" stroke="rgba(255,255,255,0.22)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="39" cy="39" r="13" fill={RED} />
      <circle cx="39" cy="39" r="9" fill="none" stroke={FRAME} strokeWidth="0.8" opacity="0.7" />
      <circle cx="39" cy="39" r="2.5" fill={FRAME} />
    </svg>
  );
}

// El disco es más alto que la banda roja y la desborda por arriba y por abajo
// (3 dic 2026). El botón deja arriba el lugar de lo que sobresale, para que
// todo el disco sea clickeable.
const BANDA_ALTO = 50;
const DISCO = 92;
const DISCO_SOBRA = (DISCO - BANDA_ALTO) / 2; // lo que asoma arriba y abajo
const BOTON_PAD = 6;
// Del borde superior del botón al centro de la banda roja. Es lo que sube el
// reproductor para quedar a caballo del borde inferior de seccion-1.png.
const REPRODUCTOR_SOLAPE = BOTON_PAD + DISCO_SOBRA + BANDA_ALTO / 2;

function Reproductor() {
  const disponible = useFileAvailable(MUSIC_SRC);
  const { playing, toggle } = useMusic(MUSIC_SRC, DESIGN_ID);

  return (
    <button
      type="button"
      className={`choco-player${playing ? " choco-playing" : ""}`}
      onClick={() => {
        if (disponible) toggle();
      }}
      aria-label={playing ? "Pausar música" : "Reproducir música"}
      aria-pressed={playing}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        // Separa el texto de la parte del disco que asoma bajo la banda.
        gap: DISCO_SOBRA + 10,
        margin: 0,
        padding: `${BOTON_PAD + DISCO_SOBRA}px ${BOTON_PAD}px ${BOTON_PAD}px`,
        background: "transparent",
        border: 0,
        cursor: disponible ? "pointer" : "default",
      }}
    >
      {/* Banda roja redondeada detrás del vinilo y las ondas (crema, para que
          se lean sobre el rojo). */}
      <span
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          height: BANDA_ALTO,
          padding: "0 14px",
          background: RED,
          borderRadius: 999,
          boxShadow: "0 6px 14px rgba(0, 0, 0, 0.3)",
        }}
      >
        <Onda lado="izq" />
        {/* El disco ocupa en la fila solo el alto de la banda y se dibuja
            centrado, desbordándola por arriba y por abajo. */}
        <span style={{ position: "relative", width: DISCO, height: BANDA_ALTO, flexShrink: 0 }}>
          <span
            style={{
              position: "absolute",
              left: 0,
              top: -DISCO_SOBRA,
              filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.35))",
            }}
          >
            <Vinilo size={DISCO} />
          </span>
        </span>
        <Onda lado="der" />
      </span>
      {/* Debajo del vinilo, ya sobre el verde */}
      <span style={{ fontFamily: SERIF_FONT, fontSize: 14, fontWeight: 600, color: FRAME, letterSpacing: "0.04em" }}>
        {playing ? "Toca para pausar" : "Toca para reproducir"}
      </span>
    </button>
  );
}

// ─── Secciones 1 y 2: imágenes completas (3 dic 2026) ────────────────────────
// El contenido de estas secciones viene diseñado dentro de los PNG: aquí solo
// se muestran a ancho completo, sin recortar. Los PNG son transparentes
// alrededor del panel crema, así que detrás se ve el verde de la sección.

/** Imagen de sección a ancho completo, alto natural (nunca recorta). */
function ImagenSeccion({ file, alt, eager = false }: { file: string; alt: string; eager?: boolean }) {
  return (
    <img
      src={`${DEMO_PHOTOS_PATH}/${file}`}
      alt={alt}
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      style={{ display: "block", width: "100%", height: "auto" }}
    />
  );
}

/**
 * seccion-1.png (435x615) con el reproductor encima. El panel crema llega
 * hasta el borde inferior del PNG (fila 613 de 615), así que el reproductor
 * sube REPRODUCTOR_SOLAPE px: el centro de la banda roja queda justo sobre el
 * borde inferior del crema, mitad sobre la imagen y mitad sobre el verde, y
 * "Toca para reproducir" queda debajo, sobre el verde.
 */
function Seccion1() {
  return (
    <section aria-label="Invitación a la Chocolatada Familiar" style={{ background: SECTION_GREEN, paddingBottom: 28 }}>
      <style>{CHOCO_CSS}</style>
      <ImagenSeccion
        file="seccion-1.png"
        alt="Querida Familia: con gran alegría los invitamos a nuestra Chocolatada Familiar, domingo 20 de diciembre a las 9:00 a.m."
        eager
      />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          marginTop: -REPRODUCTOR_SOLAPE,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Reproductor />
      </div>
    </section>
  );
}

function Seccion2() {
  return (
    <section aria-label="Lo más importante es estar juntos" style={{ background: SECTION_GREEN }}>
      <ImagenSeccion
        file="seccion-2.png"
        alt="Lo más importante es estar juntos. Los meses pasan volando y la rutina muchas veces nos mantiene ocupados, pero hay algo que nunca debe cambiar: nuestras ganas de seguir siendo familia. Esto se trata de volver a escucharnos reír, darnos ese abrazo que quedó pendiente y recordar que, pase lo que pase, nos tenemos los unos a los otros."
      />
    </section>
  );
}

/**
 * Sección 3, ubicación: seccion-3.png (453x347) con dos botones encima, en el
 * hueco crema a la derecha de la señora. Posición y tamaños van en % / cqw del
 * ancho de la imagen (el wrapper es un contenedor de tamaño), así caen en el
 * mismo lugar relativo en cualquier ancho. Medidas sobre el PNG: el hueco va
 * de x≈265 a x≈400 y de y≈160 a y≈285. Si se cambia el PNG, volver a medir.
 *
 * Demo: la ubicación de demostración de siempre (venueFor). Cliente: el local
 * de la Fam. Barrientos en Huaral.
 */
function Seccion3({ demo }: { demo: boolean }) {
  const venue = venueFor(demo, VENUE_FAM_BARRIENTOS);
  const boton: React.CSSProperties = {
    display: "block",
    textAlign: "center",
    background: SECTION_GREEN,
    color: FRAME,
    fontFamily: SERIF_FONT,
    fontWeight: 700,
    fontSize: "3.1cqw",
    letterSpacing: "0.06em",
    lineHeight: 1.1,
    textDecoration: "none",
    padding: "2.4cqw 1.5cqw",
    borderRadius: "2.6cqw",
    boxShadow: "0 0.8cqw 2cqw rgba(22, 62, 51, 0.3)",
    whiteSpace: "nowrap",
  };
  return (
    <section aria-label="Ubicación" style={{ background: SECTION_GREEN, padding: `${SECTION_GAP} 0` }}>
      <div style={{ position: "relative", containerType: "inline-size" }}>
        <ImagenSeccion file="seccion-3.png" alt="La chocolatada será en Av. Las Palmeras 156" />
        <div
          style={{
            position: "absolute",
            left: "59%",
            width: "29%",
            top: "47%",
            display: "flex",
            flexDirection: "column",
            gap: "3cqw",
          }}
        >
          <a href={venue.mapsUrl} target="_blank" rel="noopener noreferrer" style={boton}>
            VER EN MAPS
          </a>
          <a href={venue.directionsUrl} target="_blank" rel="noopener noreferrer" style={boton}>
            ¿CÓMO LLEGAR?
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── Sección 4: galería del sobre (3 dic 2026) ───────────────────────────────
// Tres capas dentro de un "escenario" con container-type: inline-size, así todo
// se mide en cqw y escala con el ancho:
//   z1  sobre-atras.png   el sobre abierto, fijo.
//   z2  ventana           caja con overflow hidden; adentro, fotos-tira.png,
//                         que sube con translateY.
//   z3  sobre-frente.png  el bolsillo del sobre: tapa la base de la tira.
//
// Medidas reales (px): sobre-atras 340x383, sobre-frente 343x218, fotos-tira
// 303x892. Todas las coordenadas de abajo están en px de sobre-atras (340 de
// ancho = 100% del sobre). El frente calza con el sobre de atrás corrido
// (-4, 165): se midió comparando píxeles (error medio 12,7 sobre 255²). Su
// borde de arriba es una V: arriba en los costados (fila 177) y abajo en el
// centro (fila 246). Si se cambia algún PNG, volver a medir todo esto.

const SOBRE_W = 340;
const SOBRE_H = 383;
const FRENTE = { x: -4, y: 165, w: 343, h: 218 };
const TIRA_RATIO = 892 / 303;
// La tira, más angosta que el sobre para que parezca que está adentro.
const TIRA_W = SOBRE_W * 0.72;
const TIRA_H = TIRA_W * TIRA_RATIO;
// Dónde queda el borde de ARRIBA de la tira (coordenadas del sobre):
// - al inicio asoma apenas por la V de la boca;
// - al final su borde de ABAJO queda en la fila 300, tapado por el frente.
//   Como la tira solo sube, su borde de abajo nunca está más arriba que eso:
//   nunca se ve.
const TIRA_TOP_INICIO = 230;
const TIRA_TOP_FINAL = 300 - TIRA_H;
// Espacio arriba del sobre para que entre la tira entera al final.
const ESCENARIO_EXTRA = Math.ceil(-TIRA_TOP_FINAL) + 12;
const ESCENARIO_H = ESCENARIO_EXTRA + SOBRE_H;
// La ventana recorta lo que baja de la fila 372 (dentro del frente, que llega
// a la 376): así la tira nunca asoma por debajo del sobre.
const VENTANA_ABAJO = ESCENARIO_EXTRA + 372;
// Recorrido de la tira, de la posición inicial a la final.
const TIRA_RECORRIDO = TIRA_TOP_INICIO - TIRA_TOP_FINAL;

const TIRA_DURACION_MS = 2600;
const TIRA_EASE = "cubic-bezier(0.22, 1, 0.36, 1)"; // ease-out suave

/** px del diseño (sobre de 340 de ancho) → cqw del escenario. */
const u = (px: number) => `${((px / SOBRE_W) * 100).toFixed(4)}cqw`;

/**
 * Progreso de la tira: 0 = adentro del sobre, 1 = afuera del todo.
 *
 * MODO ACTUAL (automático): pasa de 0 a 1 una sola vez cuando el sobre entra
 * en pantalla, y la transición CSS de `transform` hace la animación
 * (`transicion` = true).
 *
 * PARA CAMBIAR A "SCROLL ATADO": reemplazar el cuerpo de este hook por un
 * listener de scroll/resize que calcule p (0..1) según la posición de `ref`
 * en la pantalla (p. ej. 0 cuando el sobre asoma por abajo y 1 cuando su
 * centro llega a la mitad de la pantalla), y devolver `transicion: false`
 * para que el movimiento siga al dedo sin retraso. Lo demás no cambia.
 */
function useProgresoTira(ref: React.RefObject<HTMLElement | null>) {
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Con "reducir movimiento" la tira igual pasa a p = 1, pero sin
    // transición: lo resuelve .choco-tira en CHOCO_CSS.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setP(1);
          io.disconnect();
        }
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return { p, transicion: true };
}

function Seccion4() {
  const sobreRef = useRef<HTMLDivElement>(null);
  const { p, transicion } = useProgresoTira(sobreRef);
  const capa: React.CSSProperties = { position: "absolute", display: "block", height: "auto", pointerEvents: "none" };

  return (
    <section
      aria-label="Nuestros recuerdos"
      style={{ background: SECTION_GREEN, paddingBottom: SECTION_GAP, paddingInline: 16 }}
    >
      <h2
        style={{
          margin: "0 0 4px",
          textAlign: "center",
          fontFamily: TITLE_FONT,
          fontWeight: "normal",
          fontSize: "clamp(34px, 10vw, 44px)",
          lineHeight: 1.1,
          color: FRAME,
        }}
      >
        Nuestros recuerdos
      </h2>

      {/* Escenario: ancho del sobre, nunca más que la pantalla. */}
      <div
        style={{
          position: "relative",
          width: "min(100%, 360px)",
          margin: "0 auto",
          containerType: "inline-size",
          // El alto NO puede ir en cqw: en su propio estilo el escenario no es
          // su contenedor y cqw tomaría el ancho de la pantalla. aspect-ratio
          // lo ata a su propio ancho.
          aspectRatio: `${SOBRE_W} / ${ESCENARIO_H}`,
        }}
      >
        {/* z1: sobre abierto. El ref va aquí: es lo que se mira para disparar. */}
        <div ref={sobreRef} style={{ position: "absolute", left: 0, top: u(ESCENARIO_EXTRA), width: "100%", height: u(SOBRE_H) }} />
        <img
          src={`${DEMO_PHOTOS_PATH}/sobre-atras.png`}
          alt=""
          aria-hidden="true"
          draggable={false}
          loading="lazy"
          style={{ ...capa, zIndex: 1, left: 0, top: u(ESCENARIO_EXTRA), width: "100%" }}
        />

        {/* z2: ventana con overflow hidden; recorta la tira arriba y abajo. */}
        <div
          style={{
            position: "absolute",
            zIndex: 2,
            left: 0,
            right: 0,
            top: 0,
            height: u(VENTANA_ABAJO),
            overflow: "hidden",
          }}
        >
          <img
            src={`${DEMO_PHOTOS_PATH}/fotos-tira.png`}
            alt="Fotos de la familia en chocolatadas anteriores"
            className="choco-tira"
            draggable={false}
            loading="lazy"
            style={{
              ...capa,
              left: "50%",
              top: u(ESCENARIO_EXTRA + TIRA_TOP_FINAL),
              width: u(TIRA_W),
              // p = 0: corrida hacia abajo todo el recorrido; p = 1: en su lugar.
              transform: `translateX(-50%) translateY(calc(${u(TIRA_RECORRIDO)} * ${1 - p}))`,
              transition: transicion ? `transform ${TIRA_DURACION_MS}ms ${TIRA_EASE}` : "none",
              willChange: "transform",
              filter: "drop-shadow(0 1cqw 2cqw rgba(0,0,0,0.25))",
            }}
          />
        </div>

        {/* z3: frente del sobre, tapando la base de la tira. */}
        <img
          src={`${DEMO_PHOTOS_PATH}/sobre-frente.png`}
          alt=""
          aria-hidden="true"
          draggable={false}
          loading="lazy"
          style={{
            ...capa,
            zIndex: 3,
            left: u(FRENTE.x),
            top: u(ESCENARIO_EXTRA + FRENTE.y),
            width: u(FRENTE.w),
          }}
        />
      </div>
    </section>
  );
}

// ─── Componente principal ────────────────────────────────────────────────────

export default function InvitationChocolatada({
  demo = false,
  familia = ["Fam.", "Barrientos"],
}: {
  demo?: boolean;
  /** Título de la portada en dos líneas. */
  familia?: [string, string];
}) {
  const [opened, setOpened] = useState(false);

  // Con la portada cerrada no hay scroll; al abrir, el scroll continuo
  // empieza desde la sección 1 (seccion-1.png).
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    if (opened) {
      window.scrollTo(0, 0);
      return;
    }
    const prev = [html.style.overflow, body.style.overflow, html.style.overscrollBehavior];
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    return () => {
      [html.style.overflow, body.style.overflow, html.style.overscrollBehavior] = prev;
    };
  }, [opened]);

  return (
    <div style={{ width: "100%", maxWidth: 430, margin: "0 auto", background: opened ? SECTION_GREEN : CREAM }}>
      {demo && <DemoBanner />}
      {opened ? (
        <>
          <Seccion1 />
          <Seccion2 />
          <Seccion3 demo={demo} />
          <Seccion4 />
        </>
      ) : (
        <Gate familia={familia} onOpen={() => setOpened(true)} />
      )}
    </div>
  );
}

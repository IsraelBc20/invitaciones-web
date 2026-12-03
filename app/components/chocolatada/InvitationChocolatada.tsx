"use client";

// Diseño "Chocolatada" (2 dic 2026): invitación navideña para reuniones
// familiares. Por ahora solo existe la portada (Gate); al abrirla se muestra
// un placeholder hasta que se armen las demás secciones.

import { useEffect, useRef, useState } from "react";
import { useMusic } from "@/app/components/shared/useMusic";
import { Snowflake } from "lucide-react";
import WhatsAppButton from "@/app/components/shared/WhatsAppButton";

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
// Crema del marco: el mismo de fondo2.png, para que no se note dónde termina.
const FRAME = "#FFF5EA";
// Franja verde alrededor del marco crema (secciones 2 y 3; 3 dic 2026).
const FRAME_GREEN = "#163E33";
// Paspartú verde, parejo en los cuatro lados (3 dic 2026: antes 32-40px).
const FRAME_PAD = "clamp(46px, 13vw, 58px)";
// Título "Chocolatada Familiar" de la sección 2: relleno verde y contorno
// desplazado rojo-marrón, colores exactos del diseño original.
const CHOCO_GREEN = "#2C891A";
const CHOCO_EDGE = "#9A350F";

const TITLE_FONT = '"ClickerScript", cursive';
const BUTTON_FONT = '"Lathusca", "ClickerScript", serif';
const THEPHIR_FONT = '"Thephir", "Cormorant Garamond", serif';
const SERIF_FONT = '"Cormorant Garamond", Georgia, serif';

// Doble trazo verde-rojo de los títulos: la sombra roja desplazada asoma abajo
// a la derecha y un filo fino arriba a la izquierda.
const TITLE_SHADOW = `3px 3px 0 ${RED}, 2px 2px 0 ${RED}, -1px -1px 0 ${RED}`;
const CHOCO_TITLE_SHADOW = `3px 3px 0 ${CHOCO_EDGE}, 2px 2px 0 ${CHOCO_EDGE}, -1px -1px 0 ${CHOCO_EDGE}`;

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

// ─── Marco compartido (secciones 2 y 3) ──────────────────────────────────────

type Esquina = "sup-izq" | "sup-der" | "inf-izq";

// Flor de pascua en una esquina del marco crema, asomando sobre su borde
// (hacia la franja verde). flor-izquierda.png / flor-derecha.png (~1080x915).
// Decoraciones grandes de las esquinas (3 dic 2026: antes 110-150px).
const FLOR_SIZE = "clamp(150px, 50%, 200px)";

/** Esquina sola (flor por defecto) o una imagen propia, como luna.png. */
type Deco = Esquina | { esquina: Esquina; file: string };

function Flor({ deco, size = FLOR_SIZE }: { deco: Deco; size?: string }) {
  const esquina = typeof deco === "string" ? deco : deco.esquina;
  const file =
    typeof deco !== "string" ? deco.file : esquina === "sup-der" ? "flor-derecha.png" : "flor-izquierda.png";
  const o = -16; // cuánto asoman sobre la franja verde
  const pos: React.CSSProperties =
    esquina === "sup-izq"
      ? { top: o, left: o }
      : esquina === "sup-der"
        ? { top: o, right: o }
        : { bottom: o, left: o };
  return (
    <img
      src={`${DEMO_PHOTOS_PATH}/${file}`}
      alt=""
      aria-hidden="true"
      draggable={false}
      style={{
        position: "absolute",
        ...pos,
        width: size,
        height: "auto",
        zIndex: 2,
        pointerEvents: "none",
        filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.18))",
      }}
    />
  );
}

/**
 * Franja verde FRAME_GREEN con la tarjeta crema adentro (fondo2.png, que ya
 * trae los copos, sobre el crema de respaldo) y un filete rojo fino. Las flores
 * se salen del borde de la tarjeta, así que la tarjeta no recorta: recorta la
 * sección, para que nunca haya scroll horizontal.
 *
 * `pie` va montado sobre el borde inferior de la tarjeta: sube `pieSolape`
 * para quedar mitad sobre el crema y mitad sobre el verde (el vinilo de la
 * sección 2).
 */
function Marco({
  label,
  flores,
  florSize,
  fullHeight = false,
  padding,
  pie,
  pieSolape = 0,
  children,
}: {
  label: string;
  flores: Deco[];
  florSize?: string;
  fullHeight?: boolean;
  padding: string;
  pie?: React.ReactNode;
  pieSolape?: number;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={label}
      style={{
        background: FRAME_GREEN,
        padding: FRAME_PAD,
        minHeight: fullHeight ? "100svh" : undefined,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "relative",
          flex: 1,
          backgroundColor: FRAME,
          backgroundImage: `url(${DEMO_PHOTOS_PATH}/fondo2.png)`,
          // A ancho completo y repetido hacia abajo: con cover el PNG se
          // agrandaba y los copos quedaban escondidos detrás del texto. El PNG
          // traía un borde claro (3 filas abajo, 2 columnas a la derecha) que
          // marcaba la costura al repetirse: se recortó a 350x568.
          backgroundSize: "100% auto",
          backgroundRepeat: "repeat-y",
          backgroundPosition: "center top",
          borderRadius: 18,
          padding,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {/* Filete rojo fino a 6px del borde de la tarjeta */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 6,
            border: `1.5px solid ${RED}`,
            borderRadius: 13,
            pointerEvents: "none",
          }}
        />
        {flores.map((d) => (
          <Flor key={typeof d === "string" ? d : d.esquina} deco={d} size={florSize} />
        ))}
        <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
      </div>
      {pie && (
        <div style={{ position: "relative", zIndex: 3, marginTop: -pieSolape, display: "flex", justifyContent: "center" }}>
          {pie}
        </div>
      )}
    </section>
  );
}

/**
 * Imagen del árbol de la sección 3. Mientras arbol-navidad.png no exista se ve
 * un recuadro con el nombre esperado. Revisa naturalWidth al montar porque un
 * error previo a la hidratación no dispara onError.
 */
function ArbolImg() {
  const [falla, setFalla] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth === 0) setFalla(true);
  }, []);

  if (falla) {
    return (
      <div
        style={{
          width: "100%",
          aspectRatio: "3 / 4",
          border: `2px dashed ${GREEN}`,
          borderRadius: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 8,
          fontFamily: SERIF_FONT,
          fontSize: 13,
          color: GREEN,
          background: "rgba(255,255,255,0.5)",
        }}
      >
        arbol-navidad.png
      </div>
    );
  }
  return (
    <img
      ref={imgRef}
      src={`${DEMO_PHOTOS_PATH}/arbol-navidad.png`}
      alt="Señora decorando el árbol de Navidad junto a su bulldog y los regalos"
      draggable={false}
      onError={() => setFalla(true)}
      style={{ display: "block", width: "100%", height: "auto" }}
    />
  );
}

// ─── Sección 2: invitación con fecha y música ────────────────────────────────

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
// reproductor para quedar a caballo del borde inferior del marco.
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
      {/* Debajo del vinilo, ya sobre la franja verde */}
      <span style={{ fontFamily: SERIF_FONT, fontSize: 14, fontWeight: 600, color: FRAME, letterSpacing: "0.04em" }}>
        {playing ? "Toca para pausar" : "Toca para reproducir"}
      </span>
    </button>
  );
}

function InvitacionSection({ familia }: { familia: [string, string] }) {
  const fechaStyle: React.CSSProperties = {
    fontFamily: THEPHIR_FONT,
    color: RED,
    lineHeight: 1,
    margin: 0,
  };

  return (
    <Marco
      label={`Invitación de la ${familia.join(" ")}`}
      flores={["sup-izq", "sup-der"]}
      fullHeight
      // Arriba: aire para que las flores no tapen "Querida Familia". Abajo:
      // espacio para la mitad del vinilo que monta sobre el borde.
      padding={`128px 16px ${REPRODUCTOR_SOLAPE + 22}px`}
      pie={<Reproductor />}
      pieSolape={REPRODUCTOR_SOLAPE}
    >
      <style>{CHOCO_CSS}</style>
        <p style={{ ...fechaStyle, fontSize: "clamp(28px, 8.4vw, 36px)", whiteSpace: "nowrap" }}>Querida Familia</p>
        <p
          style={{
            margin: "14px auto 0",
            maxWidth: 280,
            fontFamily: SERIF_FONT,
            fontWeight: 700,
            fontSize: "clamp(15px, 4.2vw, 18px)",
            letterSpacing: "0.08em",
            lineHeight: 1.35,
            color: GREEN,
            textTransform: "uppercase",
          }}
        >
          Con gran alegría los invitamos a nuestra
        </p>

        <h2
          style={{
            margin: "18px 0 0",
            fontFamily: TITLE_FONT,
            fontWeight: "normal",
            fontSize: "clamp(46px, 14.5vw, 66px)",
            lineHeight: 0.95,
            color: CHOCO_GREEN,
            textShadow: CHOCO_TITLE_SHADOW,
          }}
        >
          <span style={{ display: "block" }}>Chocolatada</span>
          <span style={{ display: "block" }}>Familiar</span>
        </h2>

        {/* Fecha y hora en dos columnas con una línea roja al medio */}
        <div
          style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 22, marginTop: 28 }}
          aria-label="Domingo 20 de diciembre, 9:00 a.m."
          role="group"
        >
          <div aria-hidden="true">
            <p style={{ ...fechaStyle, fontSize: 34 }}>Dom</p>
            <p style={{ ...fechaStyle, fontSize: 60 }}>20</p>
            <p style={{ ...fechaStyle, fontSize: 34 }}>Dic</p>
          </div>
          <div aria-hidden="true" style={{ width: 2, alignSelf: "stretch", background: RED, borderRadius: 1 }} />
          <div aria-hidden="true">
            <p style={{ ...fechaStyle, fontSize: 56 }}>9:00</p>
            <p style={{ ...fechaStyle, fontSize: 36, marginTop: 4 }}>a.m</p>
          </div>
        </div>
    </Marco>
  );
}

// ─── Sección 3: lo más importante ────────────────────────────────────────────

function ImportanteSection() {
  const texto: React.CSSProperties = {
    margin: 0,
    fontFamily: SERIF_FONT,
    color: GREEN,
    lineHeight: 1.45,
  };
  return (
    <Marco
      label="Lo más importante es estar juntos"
      // Abajo a la izquierda va la luna navideña (3 dic 2026), no una flor.
      flores={["sup-der", { esquina: "inf-izq", file: "luna.png" }]}
      // Aire arriba y abajo para que la flor y la luna no tapen el texto.
      // Laterales de 14px para que las dos columnas de abajo quepan.
      padding="124px 14px 136px"
    >
      <h2
        style={{
          margin: 0,
          fontFamily: TITLE_FONT,
          fontWeight: "normal",
          fontSize: "clamp(34px, 10.5vw, 48px)",
          lineHeight: 1,
          color: GREEN_DARK,
        }}
      >
        <span style={{ display: "block" }}>Lo más importante</span>
        <span style={{ display: "block" }}>es estar juntos</span>
      </h2>

      <p style={{ ...texto, marginTop: 20, fontSize: "clamp(16px, 4.4vw, 19px)", fontWeight: 500 }}>
        Los meses pasan volando y la rutina muchas veces nos mantiene ocupados, pero hay algo que nunca debe
        cambiar: nuestras ganas de seguir siendo familia.
      </p>

      {/* Dos columnas lado a lado (3 dic 2026, como el diseño): la cursiva en
          una columna angosta a la izquierda y el árbol, más ancho, a la
          derecha, alineados abajo. La cursiva tiene ancho fijo (34%, mín.
          86px) y el árbol se lleva todo el resto, más 10px del padding derecho
          de la tarjeta (marginRight negativo) para verse lo más grande posible.
          86 + 8 de gap + 140 (base del árbol) caben desde ~357px de pantalla;
          más angosto, el árbol baja debajo del texto. */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          gap: 8,
          marginTop: 22,
          marginRight: -10,
        }}
      >
        <p
          style={{
            ...texto,
            flex: "0 0 max(86px, 34%)",
            minWidth: 0,
            fontSize: "clamp(14px, 3.7vw, 16px)",
            lineHeight: 1.4,
            fontStyle: "italic",
            textAlign: "left",
          }}
        >
          Esto se trata de volvernos a escucharnos reír, darnos ese abrazo que quedó pendiente y recordar que, pase lo
          que pase, nos tenemos los unos a los otros...
        </p>
        <div style={{ flex: "1 1 140px", minWidth: 0 }}>
          <ArbolImg />
        </div>
      </div>
    </Marco>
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
  // empieza desde la sección 2.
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
    <div style={{ width: "100%", maxWidth: 430, margin: "0 auto", background: CREAM }}>
      {demo && <DemoBanner />}
      {opened ? (
        <>
          <InvitacionSection familia={familia} />
          <ImportanteSection />
        </>
      ) : (
        <Gate familia={familia} onOpen={() => setOpened(true)} />
      )}
    </div>
  );
}

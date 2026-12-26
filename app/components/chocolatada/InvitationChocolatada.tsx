"use client";

// Diseño "Chocolatada" (2 dic 2026): invitación navideña para reuniones
// familiares. Portada (Gate) armada con HTML; al abrirla, las secciones 1 y 2
// son imágenes completas diseñadas por el usuario (seccion-1.png con el
// reproductor encima, y seccion-2.png sola).

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getMusicAudio, precargarMusica, useMusic } from "@/app/components/shared/useMusic";
import { ChevronLeft, ChevronRight, Images, Snowflake, X, ZoomIn } from "lucide-react";
import WhatsAppButton from "@/app/components/shared/WhatsAppButton";
import { venueFor, VENUE_FAM_BARRIENTOS } from "@/lib/venue";
import { cadenaUrls, ImagenConRespaldo, urlSlot, type MapaImagenes } from "@/app/components/shared/imagenesSlots";

const WHATSAPP = "51993092110";
const DEMO_PHOTOS_PATH = "/chocolatada-demo/photos";
export const DESIGN_ID = "chocolatada";
export const MUSIC_SRC = "/chocolatada-demo/music.mp3";

// Paleta
const CREAM = "#FFF4E8";
const GREEN_DARK = "#1B3A2B";
const RED = "#C62828";
const GOLD = "#C9A04C";
// Crema de las ondas, el centro del disco y el texto del reproductor.
export const FRAME = "#FFF5EA";
// Verde detrás de las imágenes de sección: asoma por los bordes transparentes
// de seccion-1.png y seccion-2.png.
export const SECTION_GREEN = "#163E33";
// Estrellas que titilan sobre el fondo verde.
const AMBAR = "#E0A64C";
// Franja verde entre una sección de imagen y la siguiente (3 dic 2026: criterio
// para todas las secciones de imagen desde la 3 en adelante).
const SECTION_GAP = "clamp(32px, 10vw, 48px)";

export const TITLE_FONT = '"ClickerScript", cursive';
export const BUTTON_FONT = '"Lathusca", "ClickerScript", serif';
export const SERIF_FONT = '"Cormorant Garamond", Georgia, serif';
const THEPHIR_FONT = '"Thephir", "Cormorant Garamond", serif';

// Portada (3 dic 2026): intro.png es la portada completa sin el botón
// (guirnalda, copos, "Fam. Barrientos", la señora con el perrito). Mide
// 1080x1920 y su fondo es este crema: rellena lo que sobra en pantallas más
// altas que 9:16 sin que se note la costura.
const INTRO_W = 1080;
const INTRO_H = 1920;
const INTRO_CREAM = "#FFF5EB";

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

/**
 * Portada: intro.png a pantalla completa, sin recortar ni deformar, y solo el
 * botón encima.
 *
 * La imagen (9:16) es más baja que la pantalla de un celular (~9:19,5): va
 * ajustada al ANCHO y apoyada ABAJO, para que la señora toque el borde
 * inferior; arriba queda una franja del mismo crema que su fondo. (Con
 * object-fit: cover se perdían ~40px por lado: adornos de la guirnalda y la
 * olla.) En pantallas más anchas que 9:16 se ajusta al alto y queda centrada.
 *
 * El botón va en % / cqw de la caja de la imagen, así cae siempre en el mismo
 * lugar: medido sobre el PNG, el título termina en la fila 1070 y la cabeza de
 * la señora empieza a la derecha (fila 1166 en x=800, 1199 en x=760). El botón
 * arranca al 56% del alto y no pasa de ±21% del ancho desde el centro, así
 * entra en ese hueco sin tocarla. Si se cambia intro.png, volver a medir.
 */
function Gate({
  familia,
  photosPath,
  imagenes,
  botonTop,
  saliendo,
  onOpen,
}: {
  familia: [string, string];
  photosPath: string;
  /** Slot "portada" (ver InvitationChocolatada). */
  imagenes?: MapaImagenes;
  /** Alto del botón en % de intro.png (cada intro tiene el título en otro lugar). */
  botonTop: string;
  /** Tocaron "Abrir invitación": la imagen se desvanece al crema del fondo. */
  saliendo: boolean;
  onOpen: () => void;
}) {
  return (
    <section
      aria-label="Portada"
      style={{
        // Fija a la pantalla (2 dic 2026): con position relative el <body>
        // (min-height: 100vh en globals.css) estiraba el contenedor por
        // encima de 100svh y en el celular la portada se deslizaba. Además,
        // mientras está cerrada, InvitationChocolatada bloquea el scroll de
        // html y body.
        position: "fixed",
        // Debajo del banner de demo (110). Al abrir la reemplaza un velo del
        // mismo crema con el mismo z-index (ver abrir).
        zIndex: 100,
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
        background: INTRO_CREAM,
      }}
    >
      {/* Caja con la proporción de intro.png: ancho completo (o el alto, en
          pantallas anchas), pegada abajo. Es el contenedor de los cqw. */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 0,
          transform: saliendo ? "translateX(-50%) scale(1.03)" : "translateX(-50%)",
          transformOrigin: "50% 60%",
          opacity: saliendo ? 0 : 1,
          transition: `opacity ${SALIDA_MS}ms ease-in, transform ${SALIDA_MS}ms ease-in`,
          width: `min(100%, calc(100svh * ${INTRO_W} / ${INTRO_H}))`,
          aspectRatio: `${INTRO_W} / ${INTRO_H}`,
          containerType: "inline-size",
        }}
      >
        {/* Respaldo (26 dic 2026; antes no tenía): si falla la del mapa, la
            de photosPath; si falla esa, la de la demo. */}
        <ImagenConRespaldo
          src={urlSlot(imagenes, "portada", `${photosPath}/intro.png`)}
          respaldo={[`${photosPath}/intro.png`, `${DEMO_PHOTOS_PATH}/intro.png`]}
          alt={`${familia.join(" ")}: invitación a la chocolatada navideña`}
          fill
          sizes="(max-width: 430px) 100vw, 430px"
          loading="eager"
          fetchPriority="high"
          draggable={false}
          style={{ objectFit: "contain" }}
        />

        <button
          type="button"
          onClick={onOpen}
          disabled={saliendo}
          style={{
            position: "absolute",
            top: botonTop,
            left: "50%",
            transform: "translateX(-50%)",
            maxWidth: "42cqw",
            whiteSpace: "nowrap",
            fontFamily: BUTTON_FONT,
            fontSize: "4.6cqw",
            letterSpacing: "0.04em",
            lineHeight: 1.2,
            color: CREAM,
            background: GREEN_DARK,
            border: 0,
            borderRadius: "3.4cqw",
            padding: "2.6cqw 4.5cqw",
            cursor: "pointer",
            boxShadow: "0 1.5cqw 4cqw rgba(27, 58, 43, 0.28)",
          }}
        >
          <span aria-hidden="true">
            Abrir invitaci
            <ConTilde vocal="o" />n
          </span>
          <span className="sr-only">Abrir invitación</span>
        </button>
      </div>
    </section>
  );
}

// ─── Utilidades ──────────────────────────────────────────────────────────────


// ─── Reproductor (encima de la sección 1) ────────────────────────────────────

// Apertura: la portada tarda SALIDA_MS en desvanecerse a crema y el velo crema
// que tapa la invitación recién montada se va en VELO_MS (en total ~0,7s).
const SALIDA_MS = 260;
const VELO_MS = 460;
// Lo más que se espera (desde el toque) a que las imágenes de arriba estén
// decodificadas antes de sacar el velo (ver abrir). Con conexión lenta, pasado
// este tiempo se abre igual y las imágenes aparecen al llegar.
const ESPERA_IMAGENES_MS = 1000;
// Imágenes que se ven apenas se abre la invitación.
const IMAGENES_ARRIBA = ["seccion-1.png", "seccion-2.png"];

export const CHOCO_CSS = `
@keyframes choco-spin { to { transform: rotate(360deg); } }
@keyframes choco-wave { 0%, 100% { transform: scaleY(0.45); } 50% { transform: scaleY(1); } }
.choco-disc { animation: choco-spin 3.2s linear infinite; animation-play-state: paused; }
.choco-wave rect { transform-box: fill-box; transform-origin: center; }
.choco-playing .choco-disc { animation-play-state: running; }
.choco-playing .choco-wave rect { animation: choco-wave 0.9s ease-in-out infinite; }
.choco-player:focus-visible { outline: 2px solid ${RED}; outline-offset: 4px; border-radius: 12px; }
/* Cielo estrellado del fondo verde (3 dic 2026; estrellas doradas con halo
   y grupos desde el 4 dic 2026): ver Cielo. Titila cada GRUPO de estrellas
   (opacity, por el compositor), no cada estrella. */
@keyframes choco-titilar {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}
.choco-grupo {
  position: absolute;
  inset: 0;
  animation: choco-titilar var(--dur) ease-in-out var(--delay) infinite;
}
.choco-estrella { position: absolute; }
/* Halo: luz ámbar difuminada detrás de la estrella. Es un degradado radial,
   no un filter: blur(), que con muchas estrellas sería caro en el celular. */
.choco-estrella-halo {
  position: absolute;
  inset: -115%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(248, 213, 138, 0.55) 0%, rgba(240, 190, 100, 0.22) 32%, rgba(224, 166, 76, 0) 66%);
}
.choco-estrella svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
/* Fuera de pantalla no titila (ver Cielo). */
.choco-cielo-quieto .choco-grupo { animation: none; opacity: 0.7; }
/* Apertura (4 dic 2026): la portada se desvanece a crema (Gate, SALIDA_MS) y
   la invitación aparece debajo de este velo crema, que se va en VELO_MS. */
@keyframes choco-velo { from { opacity: 1; } to { opacity: 0; } }
.choco-velo {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  margin: 0 auto;
  width: 100%;
  max-width: 430px;
  background: ${INTRO_CREAM};
  z-index: 100;
  pointer-events: none;
  animation: choco-velo ${VELO_MS}ms ease-out forwards;
}
/* Velo quieto mientras la invitación termina de montarse y pintarse detrás
   (ver abrir). 0.999 y no 1: si fuera opaco del todo, el navegador no pintaría
   lo que tapa y recién lo haría al empezar el fundido, salteándolo. */
.choco-velo.choco-velo-quieto { animation: none; opacity: 0.999; }
/* Aparición de cada sección al entrar en pantalla (4 dic 2026): ver Aparecer.
   Al terminar queda en opacity 1 y transform none, que no crean contexto de
   apilado ni bloque contenedor: el visor de fotos (fixed) y el sticky del
   sobre siguen funcionando igual. */
.choco-aparecer {
  position: relative;
  opacity: 0;
  transform: translateY(26px);
  transition: opacity 0.8s ease-out, transform 0.9s cubic-bezier(0.22, 0.61, 0.36, 1);
}
.choco-aparecer.choco-visto { opacity: 1; transform: none; }
.choco-aparecer.choco-sin-fundido { opacity: 1; transform: translateY(18px); transition: transform ${VELO_MS + 200}ms cubic-bezier(0.22, 0.61, 0.36, 1); }
.choco-aparecer.choco-sin-fundido.choco-visto { transform: none; }
/* Botón "Mira nuestros recuerdos" (4 dic 2026). */
.choco-boton-recuerdos { transition: transform 0.2s ease, background-color 0.2s ease; }
.choco-boton-recuerdos:hover { background-color: #1d4d40 !important; transform: translateY(-1px); }
.choco-boton-recuerdos:active { transform: scale(0.97); }
.choco-boton-recuerdos:focus-visible { outline: 2px solid ${FRAME}; outline-offset: 4px; }
@media (prefers-reduced-motion: reduce) {
  .choco-disc, .choco-playing .choco-wave rect { animation: none; }
  .choco-grupo { animation: none; opacity: 0.85; }
  .choco-pista, .choco-pista-icono::after { animation: none; }
  .choco-velo { display: none; }
  .choco-aparecer, .choco-aparecer.choco-sin-fundido { opacity: 1; transform: none; transition: none; }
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

function Reproductor({ src, disponible }: { src: string; disponible: boolean }) {
  const { playing, toggle } = useMusic(src, DESIGN_ID);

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

/**
 * Vinilo flotante (4 dic 2026): mini versión del de la sección 1, fijo abajo a
 * la derecha. Aparece (fade) cuando la sección 1 sale de la pantalla y se va
 * cuando vuelve. Usa el MISMO audio que el vinilo grande (useMusic con el mismo
 * src y grupo comparte un único elemento de audio), así los dos controles
 * reflejan siempre el mismo estado. Sin audio disponible no se muestra.
 * z-index 150: encima del contenido y del banner de demo (110), debajo del
 * visor de fotos (200).
 */
// ─── Música entre la invitación y la galería de recuerdos (4 dic 2026) ──────
// El audio es uno solo para todo el diseño (useMusic, grupo DESIGN_ID): al
// pasar de la invitación a la galería con <Link> (o al volver) la canción
// sigue sonando sin cortarse, siempre que la página nueva registre el grupo
// enseguida (useMusic corta el audio si pasan 200ms sin nadie del grupo
// montado). Por eso la invitación y la galería llaman a useMusic desde el
// componente principal, no solo desde los vinilos (que aparecen más tarde).
//
// Si la página se recarga o se abre de cero, el audio se pierde: al salir
// (pagehide) se guarda en sessionStorage si sonaba y por dónde iba, y la
// galería lo retoma desde ahí (ver GaleriaRecuerdos). La invitación no:
// en ella la canción nunca arranca sola, solo con el vinilo.

const MUSICA_GUARDADA = "choco-musica";

/** ¿Está sonando esta canción ahora mismo? */
export const musicaSonando = (src: string) => {
  const a = getMusicAudio();
  return !!a && !a.paused && a.src === new URL(src, window.location.href).href;
};

/** Al salir de la página guarda si la canción sonaba y en qué segundo. */
export function useGuardarMusica(src: string) {
  useEffect(() => {
    const guardar = () => {
      const a = getMusicAudio();
      if (a && musicaSonando(src)) {
        sessionStorage.setItem(MUSICA_GUARDADA, JSON.stringify({ src, t: a.currentTime }));
      } else {
        sessionStorage.removeItem(MUSICA_GUARDADA);
      }
    };
    window.addEventListener("pagehide", guardar);
    return () => window.removeEventListener("pagehide", guardar);
  }, [src]);
}

/** Lee (y borra) lo guardado por useGuardarMusica: el segundo, si sonaba. */
export function leerMusicaGuardada(src: string): number | null {
  try {
    const g = JSON.parse(sessionStorage.getItem(MUSICA_GUARDADA) ?? "null");
    sessionStorage.removeItem(MUSICA_GUARDADA);
    return g && g.src === src && typeof g.t === "number" ? g.t : null;
  } catch {
    return null;
  }
}

export function ViniloFlotante({ src, visible }: { src: string; visible: boolean }) {
  const { playing, toggle } = useMusic(src, DESIGN_ID);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Pausar música" : "Reproducir música"}
      aria-pressed={playing}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`choco-player${playing ? " choco-playing" : ""}`}
      style={{
        position: "fixed",
        zIndex: 150,
        right: "max(16px, calc(50vw - 215px + 16px))",
        bottom: "calc(env(safe-area-inset-bottom, 0px) + 18px)",
        width: 58,
        height: 58,
        padding: 0,
        border: `3px solid ${RED}`,
        borderRadius: "50%",
        background: RED,
        boxShadow: "0 6px 16px rgba(0, 0, 0, 0.35)",
        cursor: "pointer",
        opacity: visible ? 1 : 0,
        transform: visible ? "scale(1)" : "scale(0.85)",
        pointerEvents: visible ? "auto" : "none",
        transition: "opacity 0.35s ease, transform 0.35s ease",
      }}
    >
      <Vinilo size={52} />
    </button>
  );
}

// ─── Secciones 1 y 2: imágenes completas (3 dic 2026) ────────────────────────
// El contenido de estas secciones viene diseñado dentro de los PNG: aquí solo
// se muestran a ancho completo, sin recortar. Los PNG son transparentes
// alrededor del panel crema, así que detrás se ve el verde de la sección.

// Ancho de las secciones 1, 2 y 3 (4 dic 2026; antes 100%): el mismo para las
// tres, centradas, así a los costados se ve algo más del verde con estrellas.
const SECCION_ANCHO = "92%";

// Proporción (ancho x alto) de las imágenes de sección, para reservarles el
// lugar antes de que carguen (atributos width/height del <img>). Sin esto, las
// diferidas (loading lazy) medían 0px al abrir: la página se corría al cargar
// y todas las secciones "entraban en pantalla" de una, así que su animación
// de aparición se gastaba sin que nadie la viera. Las del demo tienen casi la
// misma proporción; al cargar manda la real.
const PROPORCION: Record<string, [number, number]> = {
  // 4 dic 2026: imágenes nuevas de la familia (antes 1366x1933 y 1366x2043).
  "seccion-1.png": [1366, 1928],
  "seccion-2.png": [1080, 1600],
  "seccion-3.png": [1439, 1101],
  "final.png": [1366, 1128],
};

/**
 * Imagen de sección a ancho completo, alto natural (nunca recorta), a su
 * resolución completa (sin next/image, sin recompresión).
 *
 * Sale de `carpeta` (la de la invitación: photosPath) y, si ahí no existe,
 * de la carpeta del demo. 4 dic 2026: antes salía SIEMPRE del demo, así que
 * las versiones nuevas de alta resolución que la familia tenía en su carpeta
 * (1366-1439px de ancho) nunca se mostraban: se veían las viejas de ~440px.
 */
function ImagenSeccion({
  file,
  alt,
  eager = false,
  carpeta = DEMO_PHOTOS_PATH,
  src,
}: {
  file: string;
  alt: string;
  eager?: boolean;
  carpeta?: string;
  /**
   * URL del slot ya resuelta (mapa de imágenes, 26 dic 2026). Sin ella,
   * `carpeta/file`. Si falla, se pasa a `carpeta/file` y después a la demo.
   */
  src?: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const propia = `${carpeta}/${file}`;
  const principal = src ?? propia;
  const clave = cadenaUrls([principal, propia, `${DEMO_PHOTOS_PATH}/${file}`]).join("|");
  // Pasa a la siguiente URL de la cadena (escribiendo el src en el DOM).
  const siguiente = useCallback(
    (img: HTMLImageElement) => {
      const cadena = clave.split("|");
      const i = cadena.findIndex((u) => new URL(u, document.baseURI).href === img.src);
      if (i >= 0 && i < cadena.length - 1) img.src = cadena[i + 1];
    },
    [clave],
  );
  // Si falló antes de que React hidratara, onError ya no dispara: se revisa al
  // montar y se cambia el src directo en el DOM.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) siguiente(img);
  }, [siguiente]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={principal}
      alt={alt}
      width={PROPORCION[file]?.[0]}
      height={PROPORCION[file]?.[1]}
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      onError={(e) => siguiente(e.currentTarget)}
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
function Seccion1({
  photosPath,
  imagenes,
  hora,
  musicSrc,
  audioOk,
  onVisible,
}: {
  hora: string;
  photosPath: string;
  imagenes?: MapaImagenes;
  musicSrc: string;
  audioOk: boolean;
  onVisible: (visible: boolean) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  // Si la sección (con su vinilo) se ve, el vinilo flotante se esconde.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => onVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [onVisible]);
  return (
    <section
      ref={ref}
      aria-label="Invitación a la Chocolatada Familiar"
      // 4 dic 2026: antes la imagen pegaba arriba (0px) y abajo quedaban
      // ~60px hasta la tarjeta de la sección 2 (paddingBottom 28 + el borde
      // transparente de seccion-2.png). Con 10vw arriba y 8px abajo queda el
      // mismo aire arriba y abajo (~40px a 390-412).
      style={{ position: "relative", paddingTop: "10vw", paddingBottom: 8 }}
    >
      <Cielo estrellas={CIELOS.invitacion} />
      <Aparecer sinFundido>
      <div style={{ width: SECCION_ANCHO, margin: "0 auto" }}>
        <ImagenSeccion
          file="seccion-1.png"
          carpeta={photosPath}
          src={urlSlot(imagenes, "seccion-1", `${photosPath}/seccion-1.png`)}
          alt={`Querida Familia: con gran alegría los invitamos a nuestra Chocolatada Familiar, domingo 20 de diciembre a las ${hora}`}
          eager
        />
      </div>
      <div
        style={{
          position: "relative",
          zIndex: 1,
          marginTop: -REPRODUCTOR_SOLAPE,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Reproductor src={musicSrc} disponible={audioOk} />
      </div>
      </Aparecer>
    </section>
  );
}

function Seccion2({ photosPath, imagenes }: { photosPath: string; imagenes?: MapaImagenes }) {
  return (
    <section aria-label="Lo más importante es estar juntos" style={{ position: "relative" }}>
      <Cielo estrellas={CIELOS.importante} />
      <Aparecer>
      <div style={{ width: SECCION_ANCHO, margin: "0 auto" }}>
      <ImagenSeccion
        file="seccion-2.png"
        carpeta={photosPath}
        src={urlSlot(imagenes, "seccion-2", `${photosPath}/seccion-2.png`)}
        alt="Lo más importante es estar juntos. Los meses pasan volando y la rutina muchas veces nos mantiene ocupados, pero hay algo que nunca debe cambiar: nuestras ganas de seguir siendo familia. Esto se trata de volver a escucharnos reír, darnos ese abrazo que quedó pendiente y recordar que, pase lo que pase, nos tenemos los unos a los otros."
      />
      </div>
      </Aparecer>
    </section>
  );
}

/**
 * Sección 3, ubicación: seccion-3.png (453x347) con dos botones encima, en el
 * hueco crema a la derecha de la señora. Posición y tamaños van en % / cqw del
 * ancho de la imagen (el wrapper es un contenedor de tamaño), así caen en el
 * mismo lugar relativo en cualquier ancho. Medido sobre el PNG (4 dic 2026):
 * la zona crema va de x=54 a x=396 y de la fila 67 a la 319. Antes los botones
 * llegaban a x=399 y pisaban el rojo del sello; ahora van de x≈258 a x≈385
 * (11 unidades de crema a la derecha) y centrados en el hueco bajo el título,
 * al lado de la señora. Si se cambia el PNG, volver a medir.
 *
 * Demo: la ubicación de demostración de siempre (venueFor). Cliente: el local
 * de la Fam. Barrientos en Huaral, o la `ubicacion` que pase la página (26 dic
 * 2026: fam-barrientos la arma con Supabase y venue.ts de respaldo).
 */
function Seccion3({
  demo,
  photosPath,
  imagenes,
  ubicacion,
}: {
  demo: boolean;
  photosPath: string;
  imagenes?: MapaImagenes;
  ubicacion?: UbicacionChocolatada;
}) {
  const venue = ubicacion ?? venueFor(demo, VENUE_FAM_BARRIENTOS);
  const boton: React.CSSProperties = {
    display: "block",
    textAlign: "center",
    background: SECTION_GREEN,
    color: FRAME,
    fontFamily: SERIF_FONT,
    fontWeight: 700,
    fontSize: "2.8cqw",
    letterSpacing: "0.05em",
    lineHeight: 1.1,
    textDecoration: "none",
    padding: "2.2cqw 1cqw",
    borderRadius: "2.4cqw",
    boxShadow: "0 0.8cqw 2cqw rgba(22, 62, 51, 0.3)",
    whiteSpace: "nowrap",
  };
  return (
    <section aria-label="Ubicación" style={{ position: "relative", padding: `${SECTION_GAP} 0` }}>
      <Cielo estrellas={CIELOS.ubicacion} />
      <Aparecer>
      <div style={{ position: "relative", containerType: "inline-size", width: SECCION_ANCHO, margin: "0 auto" }}>
        <ImagenSeccion
          file="seccion-3.png"
          carpeta={photosPath}
          src={urlSlot(imagenes, "seccion-3", `${photosPath}/seccion-3.png`)}
          alt="La chocolatada será en Av. Las Palmeras 156" />
        <div
          style={{
            position: "absolute",
            left: "57%",
            width: "28%",
            // 4 dic 2026: antes 50% (filas 173-253); al 55% su centro cae a la
            // altura del centro de la señora (~fila 229 de 347).
            top: "55%",
            display: "flex",
            flexDirection: "column",
            gap: "2.6cqw",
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
      </Aparecer>
    </section>
  );
}

// ─── Sección 4: sobre con postales (3 dic 2026) ──────────────────────────────
// Tres capas dentro de un "escenario" con container-type: inline-size, así todo
// se mide en cqw y escala con el ancho:
//   z1  sobre-atras.png   el sobre abierto, fijo.
//   z2  ventana           caja con overflow hidden; adentro, la tira de 4
//                         postales apiladas (foto1 arriba), que sube con
//                         translateY.
//   z3  sobre-frente.png  el bolsillo del sobre: tapa la base de la tira.
//
// Medidas reales (px): sobre-atras 340x383, sobre-frente 343x218, fondo-foto
// 998x768, foto1..4 ~265x182-196. Las coordenadas del sobre están en px de
// sobre-atras (340 de ancho = 100% del sobre). El frente calza con el sobre de
// atrás corrido (-4, 165): se midió comparando píxeles. Su borde de arriba es
// una V: fila 177 en los costados y 246 en el centro. Si se cambia algún PNG,
// volver a medir todo esto.
//
// Rutas: el sobre es decorativo y sale siempre de /chocolatada-demo/photos.
// El marco y las fotos salen de photosPath: la ruta cliente pasa
// /chocolatada/fam-barrientos; la demo usa /chocolatada-demo/photos, donde
// todavía no hay fotos: ahí se ven recuadros "Foto de ejemplo" hasta que se
// copien foto1..foto5 (y fondo-foto.png) con esos nombres.

const SOBRE_W = 340;
const SOBRE_H = 383;
const FRENTE = { x: -4, y: 165, w: 343, h: 218 };

// 4 dic 2026: pasaron de 4 a 5 (foto5.png). Todo lo de abajo (alto de la
// tira, escenario, recorrido) se calcula con la cantidad: para agregar otra,
// sumarla acá y revisar TRAMO_SCROLL. Cada postal más alarga el escenario, y
// como título + escenario tienen que caber en una pantalla, el sobre se
// achica (a 390x844: 328px de ancho con 4, 274px con 5).
const POSTALES = ["foto1.png", "foto2.png", "foto3.png", "foto4.png", "foto5.png"];
const MARCO_RATIO = 768 / 998; // fondo-foto.png
// Hueco para la foto dentro del marco, en % del marco: deja libre el
// troquelado (~50-75px del PNG) y tiene la proporción de las fotos (~1,37).
const HUECO = { x: 8, y: 10.2 };
// La tira, más angosta que el sobre para que parezca que está adentro.
const TIRA_W = SOBRE_W * 0.72;
const POSTAL_H = TIRA_W * MARCO_RATIO;
// Negativo (4 dic 2026): las postales se montan 20 unidades una sobre otra,
// como sellos apilados, para que la tira sea más corta y el sobre pueda ser
// más ancho sin que el conjunto deje de caber en una pantalla mientras está
// fijo. El solape cae sobre el borde crema del marco (10,2% de alto, ~19
// unidades): de la foto de abajo se tapa como mucho 1 unidad.
const POSTAL_GAP = -20;
const TIRA_H = POSTALES.length * POSTAL_H + (POSTALES.length - 1) * POSTAL_GAP;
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

/** px del diseño (sobre de 340 de ancho) → cqw del escenario. */
const u = (px: number) => `${((px / SOBRE_W) * 100).toFixed(4)}cqw`;

// Scroll atado (3 dic 2026): mientras se recorre TRAMO_SCROLL, el bloque del
// sobre queda fijo (sticky) y la tira sube de 0 a 1. Con 4 postales eran
// 70svh; con 5 (4 dic 2026), 85svh: cada postal tiene el mismo tramo de dedo
// que antes y la tira (que recorre ~640-700px) no va más brusca.
const TRAMO_SCROLL = "85svh";
// Lo que ocupa el título arriba del escenario; el escenario se achica para
// que título + escenario quepan en una pantalla mientras está fijo.
const TITULO_ALTO = "72px";
// Ancho del sobre: el 84% de la pantalla (un poco menos que la tarjeta de la
// fecha, que va al 89%), salvo que el alto de la pantalla no dé para tanto.
const SOBRE_ANCHO = "84vw";

/** transform de la tira para un progreso p (0 = adentro, 1 = afuera). */
const transformTira = (p: number) =>
  `translateX(-50%) translateY(calc(${u(TIRA_RECORRIDO)} * ${(1 - p).toFixed(4)}))`;

/**
 * Progreso de la tira, ATADO AL SCROLL (3 dic 2026; antes era automático con
 * IntersectionObserver y una transición de 2,6s).
 *
 * `seccion` es la <section> alta (pantalla + TRAMO_SCROLL) cuyo `bloque`
 * interior es sticky. p = 0 cuando la sección llega arriba de la pantalla (el
 * bloque se fija) y p = 1 cuando se termina de recorrer el tramo (el bloque se
 * suelta). Antes de llegar, p = 0; después, p = 1.
 *
 * SOLO AVANZA (3 dic 2026): se guarda el máximo alcanzado y la tira se ubica
 * según ese máximo. Si el usuario vuelve a subir, las postales se quedan
 * afuera en vez de meterse otra vez al sobre. Cuando llega a 1 ya no hay nada
 * que mover y se dejan de escuchar los eventos.
 *
 * SIN TRAMO MUERTO (4 dic 2026): como la tira ya no se mueve después de
 * llegar a 1, el tramo fijo (TRAMO_SCROLL) quedaba "muerto" cada vez que se
 * volvía a pasar por ahí, sobre todo al subir. Apenas p llega a 1, colapsar()
 * achica la sección a la altura del bloque (sin tramo) y en el mismo cuadro
 * corre el scroll lo mismo que se achicó, así en pantalla no se mueve nada y
 * desde ahí el scroll es normal en los dos sentidos. Para que el navegador no
 * corrija el scroll por su cuenta (scroll anchoring) y lo haga doble,
 * InvitationChocolatada pone overflow-anchor: none en html.
 *
 * Para no re-renderizar React en cada cuadro, el valor no va a un estado:
 * `aplicar(p)` lo escribe directo en el DOM. Los eventos de scroll se juntan
 * en un solo requestAnimationFrame por cuadro.
 *
 * Con "reducir movimiento" se aplica p = 1 una vez y no se escucha el scroll.
 */
function useProgresoTira(
  seccion: React.RefObject<HTMLElement | null>,
  bloque: React.RefObject<HTMLElement | null>,
  aplicar: (p: number) => void
) {
  useEffect(() => {
    const sec = seccion.current;
    const blq = bloque.current;
    if (!sec || !blq) return;
    // Saca el tramo de scroll y compensa el scroll para que no salte nada:
    // el bloque queda en la misma posición de la pantalla que tenía.
    const colapsar = () => {
      const bloqueAntes = blq.getBoundingClientRect().top;
      sec.style.setProperty("height", `${blq.offsetHeight}px`);
      const bloqueDespues = blq.getBoundingClientRect().top;
      const corrida = bloqueDespues - bloqueAntes;
      if (corrida) window.scrollBy(0, corrida);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      aplicar(1);
      colapsar();
      return;
    }
    let frame = 0;
    // Máximo alcanzado: la tira nunca vuelve por debajo de esto.
    let maximo = -1;
    const soltar = () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
    };
    const medir = () => {
      frame = 0;
      const tramo = sec.offsetHeight - blq.offsetHeight;
      const top = sec.getBoundingClientRect().top;
      let p = tramo > 0 ? Math.min(1, Math.max(0, -top / tramo)) : 1;
      // Los altos en svh tienen decimales: sin esto p se quedaba en 0,999.
      if (p > 0.995) p = 1;
      else if (p < 0.005) p = 0;
      if (p - maximo > 0.0005) {
        maximo = p;
        aplicar(p);
        if (p === 1) {
          soltar();
          colapsar();
        }
      }
    };
    function pedir() {
      if (!frame) frame = requestAnimationFrame(medir);
    }
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    // Después de registrar: si ya arranca en 1 (recarga a mitad de página),
    // soltar() los saca enseguida.
    medir();
    return () => {
      soltar();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [seccion, bloque, aplicar]);
}

/**
 * Imagen de slot que se prueba en el navegador (postales y sección 4): la
 * `principal` (la del mapa de imágenes o, sin mapa, la de siempre) y la
 * `propia` (la de siempre, en photosPath). Sin mapa son la misma URL.
 */
type ImagenSlot = { principal: string; propia: string };

/**
 * Qué imágenes de slot existen. Se prueba la principal de cada slot y, solo si
 * falla, la propia (respaldo en el navegador, 26 dic 2026). Sin mapa de
 * imágenes se prueban exactamente las mismas URLs, en el mismo orden, que
 * antes. `src(slot)` es la URL a mostrar; `ok(slot)`: true si existe, false
 * si falló, null mientras carga. Así la demo, sin fotos, muestra los recuadros
 * de ejemplo en vez de imágenes rotas.
 */
function useSlotsDisponibles(slots: ImagenSlot[]) {
  const [estado, setEstado] = useState<Record<string, boolean>>({});
  const lista = cadenaUrls(
    slots.flatMap((s) => (estado[s.principal] === false ? [s.principal, s.propia] : [s.principal])),
  );
  const clave = lista.join("|");
  // Cada URL se prueba una sola vez: cuando la lista crece (el respaldo de una
  // principal que falló), solo se piden las nuevas.
  const pedidas = useRef(new Set<string>());
  const vivo = useRef(true);
  useEffect(() => {
    vivo.current = true;
    for (const src of clave.split("|")) {
      if (pedidas.current.has(src)) continue;
      pedidas.current.add(src);
      const img = new window.Image();
      img.onload = () => vivo.current && setEstado((e) => ({ ...e, [src]: true }));
      img.onerror = () => vivo.current && setEstado((e) => ({ ...e, [src]: false }));
      img.src = src;
    }
    return () => {
      vivo.current = false;
    };
  }, [clave]);
  const src = (s: ImagenSlot) => (estado[s.principal] === false ? s.propia : s.principal);
  const ok = (s: ImagenSlot): boolean | null => {
    const u = src(s);
    return u in estado ? estado[u] : null;
  };
  return { src, ok };
}

/** Una postal: marco fondo-foto.png con la foto en el hueco del medio. */
function Postal({
  marco,
  foto,
  numero,
  marcoOk,
  fotoOk,
  pista = false,
  onAbrir,
}: {
  marco: string;
  foto: string;
  numero: number;
  marcoOk: boolean | null;
  fotoOk: boolean | null;
  /** Pista de "tócame" (solo la primera postal): latido suave + lupa. */
  pista?: boolean;
  onAbrir: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  // La pista solo corre mientras la postal se ve (al bajar y al subir): el
  // IntersectionObserver pone o saca la clase en-vista, que pausa o arranca
  // la animación. Tiene en cuenta el recorte de la ventana del sobre.
  useEffect(() => {
    const el = ref.current;
    if (!pista || !el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("en-vista", e.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [pista, fotoOk]);
  const hueco: React.CSSProperties = {
    position: "absolute",
    left: `${HUECO.x}%`,
    right: `${HUECO.x}%`,
    top: `${HUECO.y}%`,
    bottom: `${HUECO.y}%`,
  };
  const contenido = (
    <>
      {marcoOk ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={marco} alt="" aria-hidden="true" draggable={false} style={{ display: "block", width: "100%", height: "100%" }} />
      ) : (
        // Sin fondo-foto.png (demo): un marco crema liso.
        <span style={{ position: "absolute", inset: 0, background: FRAME, borderRadius: "1.6cqw" }} />
      )}
      {fotoOk ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={foto}
          alt=""
          draggable={false}
          style={{ ...hueco, width: `${100 - 2 * HUECO.x}%`, height: `${100 - 2 * HUECO.y}%`, objectFit: "cover" }}
        />
      ) : fotoOk === false ? (
        <span
          style={{
            ...hueco,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: `0.5cqw dashed ${SECTION_GREEN}`,
            color: SECTION_GREEN,
            fontFamily: SERIF_FONT,
            fontWeight: 600,
            fontSize: "4.2cqw",
          }}
        >
          Foto de ejemplo
        </span>
      ) : null}
      {pista && fotoOk && (
        // Lupa en la esquina de la foto, con una onda que se expande.
        <span
          aria-hidden="true"
          className="choco-pista-icono"
          style={{
            position: "absolute",
            right: `${HUECO.x + 2.5}%`,
            bottom: `${HUECO.y + 3}%`,
            width: "8.5cqw",
            height: "8.5cqw",
            borderRadius: "50%",
            background: "rgba(255, 245, 234, 0.92)",
            color: SECTION_GREEN,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0.6cqw 1.6cqw rgba(0,0,0,0.25)",
          }}
        >
          <ZoomIn size="60%" strokeWidth={2.2} />
        </span>
      )}
    </>
  );
  const caja: React.CSSProperties = {
    position: "relative",
    display: "block",
    width: "100%",
    aspectRatio: `${998} / ${768}`,
    padding: 0,
    border: 0,
    background: "transparent",
  };
  // Solo las postales con foto real se amplían.
  return fotoOk ? (
    <button
      ref={ref}
      type="button"
      onClick={onAbrir}
      aria-label={`Ampliar foto ${numero}`}
      className={pista ? "choco-pista" : undefined}
      style={{ ...caja, cursor: "zoom-in" }}
    >
      {contenido}
    </button>
  ) : (
    <div style={caja} aria-hidden="true">
      {contenido}
    </div>
  );
}

/**
 * Visor a pantalla completa con las fotos sin marco. Se pasa entre fotos con
 * swipe (Pointer Events: touch y mouse), con las flechas en pantalla o con
 * las flechas del teclado; se cierra con la X, tocando el fondo o con Escape.
 * Mientras está abierto bloquea el scroll de la página.
 */
function VisorFotos({ fotos, inicio, onCerrar }: { fotos: string[]; inicio: number; onCerrar: () => void }) {
  const [i, setI] = useState(inicio);
  const [arrastre, setArrastre] = useState(0);
  const gesto = useRef<{ x: number; y: number; movio: boolean } | null>(null);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const n = fotos.length;
  const ir = (d: number) => setI((v) => (v + d + n) % n);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
      else if (e.key === "ArrowLeft") setI((v) => (v - 1 + n) % n);
      else if (e.key === "ArrowRight") setI((v) => (v + 1) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [n, onCerrar]);

  // Bloquea el scroll del fondo y devuelve el foco al cerrar.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prev = [html.style.overflow, body.style.overflow];
    const foco = document.activeElement as HTMLElement | null;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    cerrarRef.current?.focus();
    return () => {
      [html.style.overflow, body.style.overflow] = prev;
      foco?.focus?.();
    };
  }, []);

  const flecha: React.CSSProperties = {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    width: 44,
    height: 44,
    borderRadius: "50%",
    border: 0,
    background: "rgba(255, 245, 234, 0.16)",
    color: FRAME,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    zIndex: 2,
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${i + 1} de ${n}`}
      onPointerDown={(e) => {
        gesto.current = { x: e.clientX, y: e.clientY, movio: false };
      }}
      onPointerMove={(e) => {
        const g = gesto.current;
        if (!g) return;
        const dx = e.clientX - g.x;
        if (Math.abs(dx) > 8) g.movio = true;
        setArrastre(dx);
      }}
      onPointerUp={(e) => {
        const g = gesto.current;
        gesto.current = null;
        setArrastre(0);
        if (!g) return;
        const dx = e.clientX - g.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - g.y)) {
          ir(dx < 0 ? 1 : -1);
        } else if (!g.movio && e.target === e.currentTarget) {
          // Toque en el fondo oscuro (no en la foto ni en los botones).
          onCerrar();
        }
      }}
      onPointerCancel={() => {
        gesto.current = null;
        setArrastre(0);
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(10, 22, 18, 0.9)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        touchAction: "pan-y",
        userSelect: "none",
      }}
    >
      <button
        ref={cerrarRef}
        type="button"
        onClick={onCerrar}
        aria-label="Cerrar"
        style={{ ...flecha, top: "calc(env(safe-area-inset-top, 0px) + 16px)", right: 16, transform: "none" }}
      >
        <X size={24} aria-hidden="true" />
      </button>

      {n > 1 && (
        <>
          <button type="button" onClick={() => ir(-1)} aria-label="Foto anterior" style={{ ...flecha, left: 10 }}>
            <ChevronLeft size={26} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => ir(1)} aria-label="Foto siguiente" style={{ ...flecha, right: 10 }}>
            <ChevronRight size={26} aria-hidden="true" />
          </button>
        </>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={fotos[i]}
        src={fotos[i]}
        alt={`Foto ${i + 1} de ${n} de la familia`}
        draggable={false}
        style={{
          display: "block",
          // A su tamaño natural como máximo (3 dic 2026): agrandarla por
          // código no suma calidad, solo la pixela. Si la foto es más grande
          // que la pantalla, se achica para caber. Al reexportar foto1..4 a
          // más resolución, el visor las muestra más grandes sin tocar nada.
          width: "auto",
          height: "auto",
          maxWidth: "min(92vw, 1000px)",
          maxHeight: "78svh",
          objectFit: "contain",
          borderRadius: 6,
          boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
          transform: `translateX(${arrastre}px)`,
          transition: arrastre ? "none" : "transform 0.2s ease",
          pointerEvents: "none",
        }}
      />

      <p
        aria-live="polite"
        style={{
          position: "absolute",
          bottom: "calc(env(safe-area-inset-bottom, 0px) + 20px)",
          left: 0,
          right: 0,
          margin: 0,
          textAlign: "center",
          color: FRAME,
          fontFamily: SERIF_FONT,
          fontSize: 15,
          letterSpacing: "0.08em",
          pointerEvents: "none",
        }}
      >
        {i + 1} / {n}
      </p>
    </div>
  );
}

function Seccion4({
  photosPath,
  imagenes,
  recuerdosHref,
}: {
  photosPath: string;
  imagenes?: MapaImagenes;
  recuerdosHref?: string;
}) {
  const seccionRef = useRef<HTMLElement>(null);
  const bloqueRef = useRef<HTMLDivElement>(null);
  const tiraRef = useRef<HTMLDivElement>(null);
  const aplicar = useCallback((p: number) => {
    if (tiraRef.current) tiraRef.current.style.transform = transformTira(p);
  }, []);
  useProgresoTira(seccionRef, bloqueRef, aplicar);
  // Slots "fondo-foto" y "postal-1".."postal-5" (mapa de imágenes); sin
  // mapa, los archivos de photosPath de siempre.
  const marcoPropio = `${photosPath}/fondo-foto.png`;
  const marcoSlot: ImagenSlot = { principal: urlSlot(imagenes, "fondo-foto", marcoPropio), propia: marcoPropio };
  const postales: ImagenSlot[] = POSTALES.map((f, k) => {
    const propia = `${photosPath}/${f}`;
    return { principal: urlSlot(imagenes, `postal-${k + 1}`, propia), propia };
  });
  const disponibles = useSlotsDisponibles([marcoSlot, ...postales]);
  const marco = disponibles.src(marcoSlot);
  const fotos = postales.map(disponibles.src);
  const fotosOk = postales.filter((p) => disponibles.ok(p) === true).map(disponibles.src);
  const [visor, setVisor] = useState<number | null>(null);
  const capa: React.CSSProperties = { position: "absolute", display: "block", height: "auto", pointerEvents: "none" };

  return (
    <>
    <section
      ref={seccionRef}
      aria-label="Nuestros recuerdos"
      // Alto = una pantalla (el bloque fijo) + el tramo de scroll en el que
      // suben las postales.
      style={{ position: "relative", height: `calc(100svh + ${TRAMO_SCROLL})` }}
    >
      {/* Bloque fijo mientras dura el tramo: título + escenario, centrados en
          la pantalla. (Verificado: el sticky funciona aunque globals.css
          ponga overflow-x: hidden en body.) */}
      <div
        ref={bloqueRef}
        style={{
          position: "sticky",
          top: 0,
          height: "100svh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingInline: 16,
          boxSizing: "border-box",
        }}
      >
      <Cielo estrellas={CIELOS.sobre} />
      <Aparecer>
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

      {/* Escenario: ancho del sobre, nunca más que la pantalla y, a lo alto,
          lo justo para que título + escenario quepan en una pantalla. */}
      <div
        style={{
          position: "relative",
          width: `min(100%, ${SOBRE_ANCHO}, 380px, calc((100svh - ${TITULO_ALTO}) * ${SOBRE_W} / ${ESCENARIO_H}))`,
          margin: "0 auto",
          containerType: "inline-size",
          // El alto NO puede ir en cqw: en su propio estilo el escenario no es
          // su contenedor y cqw tomaría el ancho de la pantalla. aspect-ratio
          // lo ata a su propio ancho.
          aspectRatio: `${SOBRE_W} / ${ESCENARIO_H}`,
        }}
      >
        {/* z1: sobre abierto. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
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
          <div
            ref={tiraRef}
            className="choco-tira"
            style={{
              position: "absolute",
              left: "50%",
              top: u(ESCENARIO_EXTRA + TIRA_TOP_FINAL),
              width: u(TIRA_W),
              display: "flex",
              flexDirection: "column",
              // Arranca adentro (p = 0); useProgresoTira lo actualiza con el
              // scroll escribiendo el transform directo en el DOM.
              transform: transformTira(0),
              willChange: "transform",
              filter: "drop-shadow(0 1cqw 2cqw rgba(0,0,0,0.25))",
            }}
          >
            {fotos.map((foto, k) => (
              <div key={postales[k].principal} style={{ marginTop: k ? u(POSTAL_GAP) : 0 }}>
                <Postal
                  marco={marco}
                  foto={foto}
                  numero={k + 1}
                  marcoOk={disponibles.ok(marcoSlot)}
                  fotoOk={disponibles.ok(postales[k])}
                  pista={k === 0}
                  onAbrir={() => setVisor(fotosOk.indexOf(foto))}
                />
              </div>
            ))}
          </div>
        </div>

        {/* z3: frente del sobre, tapando la base de la tira. No recibe toques:
            los clics pasan a la postal de abajo. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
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
      </Aparecer>
      </div>

      {visor !== null && fotosOk.length > 0 && (
        <VisorFotos fotos={fotosOk} inicio={visor} onCerrar={() => setVisor(null)} />
      )}
    </section>
    {recuerdosHref && <BotonRecuerdos href={recuerdosHref} />}
    </>
  );
}

// ─── Botón "Mira nuestros recuerdos" (4 dic 2026) ────────────────────────────
// Al final del sobre, FUERA de su <section>: la sección mide exactamente su
// bloque fijo + el tramo de scroll (y después colapsar() la deja del alto del
// bloque), así que no le cabe nada más adentro. Lleva su propio cielo.
// Solo aparece si la invitación pasa recuerdosHref (hoy, la Fam. Barrientos):
// la demo no tiene galería de recuerdos.
// El fondo de la página es el mismo verde del botón: se distingue por el borde
// crema y la sombra. "MIRA NUESTROS RECUERDOS" no tiene tildes, así que va en
// Lathusca como "CONFIRMAR ASISTENCIA" (la versión demo de la fuente no trae
// letras con tilde, ver ConTilde).
// id="recuerdos": al volver desde la galería (/…#recuerdos) la invitación se
// abre sola y baja hasta acá (ver el componente principal).

function BotonRecuerdos({ href }: { href: string }) {
  return (
    <div
      id="recuerdos"
      style={{ position: "relative", padding: `${SECTION_GAP} 16px 0`, textAlign: "center" }}
    >
      <Cielo estrellas={CIELOS.recuerdos} />
      <Aparecer>
        <Link
          href={href}
          className="choco-boton-recuerdos"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "14px 26px",
            borderRadius: 999,
            background: SECTION_GREEN,
            border: `1.5px solid ${FRAME}`,
            boxShadow: "0 0 0 4px rgba(255, 245, 234, 0.12), 0 8px 22px rgba(0, 0, 0, 0.35)",
            color: FRAME,
            fontFamily: BUTTON_FONT,
            fontSize: "clamp(14px, 4vw, 17px)",
            letterSpacing: "0.06em",
            textDecoration: "none",
            whiteSpace: "nowrap",
          }}
        >
          <Images size={20} aria-hidden="true" />
          MIRA NUESTROS RECUERDOS
        </Link>
      </Aparecer>
    </div>
  );
}

// ─── Sección "La fecha se acerca" (3 dic 2026) ───────────────────────────────
// seccion-4.png (marco a rayas, "¡La fecha se acerca!" y el texto largo) con
// dos cosas encima, en cqw de la imagen:
//   - la cuenta regresiva en el hueco bajo el título;
//   - el botón "Confirmar asistencia": boton-perrito.png DETRÁS y
//     boton-pildora.png (píldora verde con las patitas) ADELANTE. El perrito
//     sube con el scroll y asoma la cabeza por encima de la píldora.
// seccion-4.png es de la familia (su texto es personal): sale de photosPath y
// la demo, sin la suya, muestra un fondo crema genérico (FondoFechaGenerico).
// La píldora y el perrito son del diseño: salen siempre de la carpeta del demo.
//
// Unidades: todas las medidas de abajo están en una caja de 385x533. El PNG
// actual (4 dic 2026) mide 1155x1600, la misma proporción a 3x: dividir sus
// filas por 3 para pasarlas a estas unidades. Medido sobre él: el título
// termina en la 74, el texto va de la 168 a la 400 (el anterior, 975x1351,
// terminaba en la 357), las rayas de abajo empiezan en la 516 y las de los
// costados ocupan ~16. Si se cambia el PNG, volver a medir y revisar las
// constantes del contador y del botón.

const FECHA_W = 385;
const FECHA_H = 533;
/** unidades de la caja (385 de ancho) → cqw de la caja de la sección. */
const uf = (px: number) => `${((px / FECHA_W) * 100).toFixed(4)}cqw`;

// Fecha y hora del evento: la cuenta regresiva y el texto alternativo de la
// sección 1 tienen que decir lo mismo que seccion-1.png. Cada invitación pasa
// la suya (prop evento); la demo, cuya imagen dice 9:00, usa EVENTO_DEMO. Desde
// el 4 dic 2026 la imagen de la Fam. Barrientos dice 10:00 (ver su page.tsx).
export type EventoChocolatada = { iso: string; hora: string };
const EVENTO_DEMO: EventoChocolatada = { iso: "2026-12-20T09:00:00-05:00", hora: "9:00 a.m." };

// Confirmación por WhatsApp del botón "Confirmar asistencia": cada invitación
// pasa la suya (prop confirmar; la Fam. Barrientos, en su page.tsx). La demo
// usa la de abajo: el número del negocio (nunca el de un cliente) y un mensaje
// de prueba sin emojis.
export type ConfirmarChocolatada = { telefono: string; mensaje: string };

/** Enlaces de los botones de la sección 3 ("Ver en maps" y "¿Cómo llegar?"). */
export type UbicacionChocolatada = { mapsUrl: string; directionsUrl: string };
const confirmarDemo = (familia: [string, string]): ConfirmarChocolatada => ({
  telefono: "51993092110",
  mensaje: `¡Hola! Con mucha alegría confirmo mi asistencia a la Chocolatada Familiar de la ${familia.join(" ")} el domingo 20 de diciembre. ¡Allí estaremos para compartir un chocolate calientito, abrazos y mucho cariño en esta Navidad!`,
});

// Zona libre para el botón: del final del texto (400) a las rayas (516).
// Píldora: 1366x384; su cuerpo verde empieza al 17% de su alto (arriba van
// las patitas). Al 50% del ancho.
// 4 dic 2026 (imagen nueva, con el texto 43 unidades más largo): píldora y
// perrito al 80% (BOTON_ESCALA, los dos juntos, con la letra del botón) y la
// píldora DENTRO de la tarjeta, terminando 6 unidades antes de las rayas. Así
// el perrito asomado queda 10 unidades debajo del texto. (Antes, al 100%, la
// píldora iba montada sobre el borde a rayas y salía 7 unidades de la
// tarjeta, porque adentro no entraban.)
const BOTON_ESCALA = 0.8;
const PILDORA_W = FECHA_W * 0.5 * BOTON_ESCALA;
const PILDORA_H = PILDORA_W * (384 / 1366);
const PILDORA_ABAJO = 510;
const PILDORA_ARRIBA = PILDORA_ABAJO - PILDORA_H;
const PILDORA_CUERPO = PILDORA_ARRIBA + PILDORA_H * 0.17;
// Perrito: 737x768, centrado entre las patitas (48,5% del ancho de la píldora).
const PERRO_W = 86 * BOTON_ESCALA;
const PERRO_H = PERRO_W * (768 / 737);
// +4 unidades a la derecha (4 dic 2026, ajuste fino pedido por el usuario).
const PERRO_CENTRO_X = (FECHA_W - PILDORA_W) / 2 + PILDORA_W * 0.485 + 4 * BOTON_ESCALA;
// Empieza con su borde de arriba justo en el cuerpo de la píldora (no se ve
// nada) y termina mostrando el 84% de arriba: la cabeza entera hasta la
// barbilla (la barbilla está en el ~81-83% del PNG; abajo solo hay cuello).
// 4 dic 2026: antes asomaba el 62% y quedaba cortado a la altura de la nariz.
// Su borde de arriba queda en la ~410: 10 unidades debajo del texto (400).
const PERRO_VISIBLE = 0.89; // 4 dic 2026: antes 0,84, asoma un poco más
const PERRO_TOP_INICIO = PILDORA_CUERPO;
const PERRO_TOP_FINAL = PILDORA_CUERPO - PERRO_H * PERRO_VISIBLE;
const PERRO_RECORRIDO = PERRO_TOP_INICIO - PERRO_TOP_FINAL;
// Ventana que recorta al perrito por abajo (justo arriba del borde inferior
// de la píldora): lo que baja de ahí nunca se ve.
const PERRO_VENTANA = { top: 300, bottom: PILDORA_ABAJO - 3 };

const transformPerro = (p: number) =>
  `translateX(-50%) translateY(calc(${uf(PERRO_RECORRIDO)} * ${(1 - p).toFixed(4)}))`;

/**
 * Progreso del perrito (0 = escondido, 1 = asomado), atado al scroll EN LOS
 * DOS SENTIDOS (4 dic 2026; antes solo avanzaba): al bajar se asoma y al
 * subir se vuelve a esconder detrás de la píldora. (El sobre de las postales
 * sigue siendo solo de avance.) Arranca cuando la píldora asoma por abajo de
 * la pantalla y termina cuando su borde de arriba llega al 55% de la
 * pantalla, o antes si la página no da para tanto (para que al final del
 * scroll quede siempre asomado del todo). Un requestAnimationFrame por cuadro
 * y el transform escrito directo en el DOM. Con "reducir movimiento", asomado
 * desde el inicio.
 */
function useAsomarPerrito(pildora: React.RefObject<HTMLElement | null>, aplicar: (p: number) => void) {
  useEffect(() => {
    const el = pildora.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      aplicar(1);
      return;
    }
    let frame = 0;
    let ultimo = -1;
    const medir = () => {
      frame = 0;
      const vh = window.innerHeight;
      const top = el.getBoundingClientRect().top;
      // Dónde va a quedar la píldora cuando se llegue al final de la página.
      const scrollMax = document.documentElement.scrollHeight - vh;
      const topAlFinal = top - (scrollMax - window.scrollY);
      const fin = Math.min(vh - 80, Math.max(vh * 0.55, topAlFinal));
      let p = Math.min(1, Math.max(0, (vh - top) / (vh - fin)));
      if (p > 0.995) p = 1;
      else if (p < 0.005) p = 0;
      // Sube y baja con el scroll: se aplica cualquier cambio.
      if (Math.abs(p - ultimo) > 0.0005) {
        ultimo = p;
        aplicar(p);
      }
    };
    const pedir = () => {
      if (!frame) frame = requestAnimationFrame(medir);
    };
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    medir();
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pildora, aplicar]);
}

/**
 * Días, horas, minutos y segundos hasta \`objetivo\` (en 0 si ya pasó). Arranca
 * en null y se calcula recién en el navegador: con Date.now() en el primer
 * render el HTML del servidor no coincidiría (ver Gotchas de CLAUDE.md).
 */
function useCuentaRegresiva(objetivoIso: string) {
  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setAhora(Date.now());
    const primero = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(primero);
      window.clearInterval(id);
    };
  }, []);
  if (ahora === null) return null;
  const resta = Math.max(0, Date.parse(objetivoIso) - ahora);
  const seg = Math.floor(resta / 1000);
  return {
    dias: Math.floor(seg / 86400),
    horas: Math.floor((seg % 86400) / 3600),
    minutos: Math.floor((seg % 3600) / 60),
    segundos: seg % 60,
  };
}

function Contador({ iso }: { iso: string }) {
  const t = useCuentaRegresiva(iso);
  const dos = (n: number | undefined) => (n === undefined ? "--" : String(n).padStart(2, "0"));
  const partes: [string, string][] = [
    [dos(t?.dias), "Días"],
    [dos(t?.horas), "Horas"],
    [dos(t?.minutos), "Minutos"],
    [dos(t?.segundos), "Segundos"],
  ];
  const numero: React.CSSProperties = {
    fontFamily: THEPHIR_FONT,
    fontSize: "10cqw",
    lineHeight: 1,
    color: SECTION_GREEN,
    fontVariantNumeric: "tabular-nums",
  };
  return (
    <div
      role="timer"
      aria-label={
        t
          ? `Faltan ${t.dias} días, ${t.horas} horas, ${t.minutos} minutos y ${t.segundos} segundos`
          : "Cuenta regresiva"
      }
      style={{
        // Todo el hueco entre el título (74) y el texto (168), con el
        // contador centrado: deja ~15 unidades libres arriba y abajo.
        position: "absolute",
        left: "6%",
        right: "6%",
        top: uf(74),
        height: uf(168 - 74),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", gap: "2.2cqw" }}>
      {partes.map(([n, etiqueta], k) => (
        <div key={etiqueta} aria-hidden="true" style={{ display: "contents" }}>
          {k > 0 && <span style={{ ...numero, fontSize: "8cqw", lineHeight: 1.2 }}>:</span>}
          <span style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: "15cqw" }}>
            <span style={numero}>{n}</span>
            <span
              style={{
                marginTop: "2.6cqw",
                fontFamily: THEPHIR_FONT,
                fontSize: "3.4cqw",
                lineHeight: 1.2,
                letterSpacing: "0.06em",
                color: SECTION_GREEN,
                opacity: 0.85,
              }}
            >
              {etiqueta}
            </span>
          </span>
        </div>
      ))}
      </div>
    </div>
  );
}

/** Fondo de la demo mientras no exista su propio seccion-4.png. */
function FondoFechaGenerico() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        // Marco a rayas rojo / crema / verde, como el del PNG.
        background:
          "repeating-linear-gradient(45deg, #C8102E 0 4cqw, #FFF5EA 4cqw 6cqw, #1F8A3B 6cqw 10cqw, #FFF5EA 10cqw 12cqw)",
      }}
    >
      <div style={{ position: "absolute", inset: "4.5cqw", background: FRAME }} />
      <p
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: uf(34),
          margin: 0,
          textAlign: "center",
          fontFamily: TITLE_FONT,
          fontSize: "10.4cqw",
          color: SECTION_GREEN,
        }}
      >
        ¡La fecha se acerca!
      </p>
    </div>
  );
}

function SeccionFecha({
  photosPath,
  imagenes,
  eventoIso,
  confirmar,
}: {
  photosPath: string;
  imagenes?: MapaImagenes;
  eventoIso: string;
  confirmar: ConfirmarChocolatada;
}) {
  // Slot "seccion-4" (mapa de imágenes); sin mapa, el de photosPath.
  const fondoPropio = `${photosPath}/seccion-4.png`;
  const fondoSlot: ImagenSlot = { principal: urlSlot(imagenes, "seccion-4", fondoPropio), propia: fondoPropio };
  const disponibles = useSlotsDisponibles([fondoSlot]);
  const fondo = disponibles.src(fondoSlot);
  const fondoOk = disponibles.ok(fondoSlot);
  const pildoraRef = useRef<HTMLAnchorElement>(null);
  const perroRef = useRef<HTMLImageElement>(null);
  const aplicar = useCallback((p: number) => {
    if (perroRef.current) perroRef.current.style.transform = transformPerro(p);
  }, []);
  useAsomarPerrito(pildoraRef, aplicar);
  // encodeURIComponent codifica el texto en UTF-8 (tildes, ¡, ñ y emojis).
  const waLink = `https://wa.me/${confirmar.telefono}?text=${encodeURIComponent(confirmar.mensaje)}`;

  return (
    <section aria-label="La fecha se acerca" style={{ position: "relative", padding: `${SECTION_GAP} 0` }}>
      <Cielo estrellas={CIELOS.fecha} />
      <Aparecer>
      {/* Tarjeta al 89% del ancho, centrada: el verde (con las estrellas)
          queda como paspartú a los costados (4 dic 2026; antes ocupaba todo
          el ancho). Todo lo de encima va en cqw de esta caja y escala con ella. */}
      <div
        style={{
          position: "relative",
          width: "89%",
          margin: "0 auto",
          aspectRatio: `${FECHA_W} / ${FECHA_H}`,
          containerType: "inline-size",
        }}
      >
        {fondoOk ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={fondo}
            alt="¡La fecha se acerca! La vida nos recuerda que el tiempo juntos es nuestro mayor tesoro."
            draggable={false}
            loading="lazy"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
          />
        ) : fondoOk === false ? (
          <FondoFechaGenerico />
        ) : null}

        <Contador iso={eventoIso} />

        {/* Perrito: detrás de la píldora, dentro de una ventana que lo recorta
            por abajo. Decorativo: no recibe toques. */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: uf(PERRO_VENTANA.top),
            height: uf(PERRO_VENTANA.bottom - PERRO_VENTANA.top),
            overflow: "hidden",
            zIndex: 1,
            pointerEvents: "none",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={perroRef}
            src={`${DEMO_PHOTOS_PATH}/boton-perrito.png`}
            alt=""
            draggable={false}
            loading="lazy"
            style={{
              position: "absolute",
              left: uf(PERRO_CENTRO_X),
              top: uf(PERRO_TOP_FINAL - PERRO_VENTANA.top),
              width: uf(PERRO_W),
              height: "auto",
              display: "block",
              transform: transformPerro(0),
              willChange: "transform",
            }}
          />
        </div>

        {/* Píldora adelante, con el texto encima: todo es el enlace. */}
        <a
          ref={pildoraRef}
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Confirmar asistencia por WhatsApp"
          style={{
            position: "absolute",
            zIndex: 2,
            left: uf((FECHA_W - PILDORA_W) / 2),
            top: uf(PILDORA_ARRIBA),
            width: uf(PILDORA_W),
            height: uf(PILDORA_H),
            display: "block",
            textDecoration: "none",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${DEMO_PHOTOS_PATH}/boton-pildora.png`}
            alt=""
            draggable={false}
            loading="lazy"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
          />
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "17%",
              bottom: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: BUTTON_FONT,
              fontSize: `${(3.5 * BOTON_ESCALA).toFixed(2)}cqw`,
              letterSpacing: "0.06em",
              color: FRAME,
              whiteSpace: "nowrap",
            }}
          >
            CONFIRMAR ASISTENCIA
          </span>
        </a>
      </div>
      </Aparecer>
    </section>
  );
}

// ─── Sección final (3 dic 2026) ──────────────────────────────────────────────
// final.png (1366x1128: "Felices Fiestas" en crema con sombra, fondo
// transparente), sola y centrada. Es del diseño: carpeta del demo.
// 4 dic 2026: al 66% del ancho (máx. 300px) en vez de a ancho completo, para
// que alrededor respire el verde con las estrellas.

function SeccionFinal() {
  return (
    <section
      aria-label="Felices Fiestas"
      style={{ position: "relative", padding: `calc(${SECTION_GAP} * 1.5) 0 calc(${SECTION_GAP} * 2)` }}
    >
      <Cielo estrellas={CIELOS.final} abajo={false} />
      <Aparecer style={{ width: "min(66%, 300px)", margin: "0 auto" }}>
        <ImagenSeccion file="final.png" alt="Felices Fiestas" />
      </Aparecer>
    </section>
  );
}

// ─── Estrellas del fondo (3 dic 2026; un cielo por sección desde el 4 dic) ──
// Cada sección lleva su propio Cielo: una capa absoluta detrás de su contenido
// (las secciones no tienen fondo propio: el verde lo pone el contenedor), así
// las estrellas solo se ven donde se ve el verde. Hasta el 4 dic 2026 había UNA
// capa para toda la página con posiciones en % de su alto: cuando el sobre
// sacaba su tramo de scroll (colapsar), la página se achicaba ese tramo y todas
// las estrellas se corrían de golpe. Con una capa por sección no se mueven, y
// la del sobre va dentro de su bloque fijo, así queda quieta con él.
//
// Titilan por GRUPOS (4 dic 2026): las estrellas de cada sección se reparten
// al azar en GRUPOS_POR_CIELO capas, y cada capa titila (solo opacity) con su
// propia duración y retardo. Como las estrellas de un grupo quedan dispersas,
// no se nota que van juntas, y además cada una tiene su brillo base. Antes
// titilaba cada estrella por separado: medido con la CPU 4x más lenta, con
// ~94 estrellas animándose a la vez el scroll iba a ~20 fps (en cada cuadro el
// navegador recalcula todas las animaciones activas; el sobre y el perrito
// piden un cuadro por cada movimiento del scroll), y con las mismas estrellas
// en 7 grupos, a casi lo mismo que sin estrellas.
//
// Posiciones fijas salidas de un PRNG con semilla: con Math.random() el HTML
// del servidor no coincidiría con el del navegador.

// Estrellas por cada "cuadrado" de ancho x ancho de verde a la vista: a 412px
// es una cada ~3.400 px² (antes, una cada ~8.000).
const ESTRELLAS_POR_CUADRADO = 50;

// Grupos que titilan por separado en cada sección (ver arriba).
const GRUPOS_POR_CIELO = 7;

// Estrella de 5 puntas en un viewBox de 100: polígono con trazo grueso y
// esquinas redondeadas (stroke-linejoin: round), así las puntas son suaves.
const ESTRELLA_PUNTOS = Array.from({ length: 10 }, (_, i) => {
  const ang = -Math.PI / 2 + (i * Math.PI) / 5;
  const r = i % 2 === 0 ? 40 : 18;
  return `${(50 + r * Math.cos(ang)).toFixed(2)},${(52 + r * Math.sin(ang)).toFixed(2)}`;
}).join(" ");

function prng(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Estrella = { top: number; left: number; size: number; halo: boolean; giro: number; brillo: number };
export type Grupo = { dur: number; delay: number; estrellas: Estrella[] };

/** Rectángulo [x0, x1, y0, y1] en unidades del ancho de la sección. */
type Zona = [number, number, number, number];

/**
 * Estrellas al azar para una sección cuyo alto es ~`aspecto` veces su ancho.
 *
 * `tapado`: la parte opaca de la imagen de la sección, donde una estrella no
 * se vería nunca. Ahí no se pone ninguna: cada estrella animada cuesta (ver
 * Cielo), y antes ~la mitad titilaba debajo de las imágenes.
 *
 * Reparto por "mejor candidato" (Mitchell): de 5 puntos al azar se queda con
 * el más lejano de los ya puestos. Queda disperso y natural: ni cuadrícula
 * (antes iban en franjas parejas a lo alto) ni grumos.
 *
 * Tamaños mezclados: 48% chicas (4,5-8px), 37% medianas (9-14px) y 15%
 * grandes (16-25px). Las chicas van SIN halo: son la mitad y a ese tamaño el
 * halo casi no se nota, así la página pinta bastante menos.
 *
 * Cada estrella cae en un grupo al azar; cada grupo titila con su ritmo
 * (1,8-6s) y su retardo.
 */
export function crearCielo(semilla: number, aspecto: number, tapado?: Zona): Grupo[] {
  const r = prng(semilla);
  const puestas: [number, number][] = [];
  const dentro = (x: number, y: number) =>
    !!tapado && x > tapado[0] && x < tapado[1] && y > tapado[2] && y < tapado[3];
  const libre = aspecto - (tapado ? (tapado[1] - tapado[0]) * (tapado[3] - tapado[2]) : 0);
  const grupos: Grupo[] = Array.from({ length: GRUPOS_POR_CIELO }, () => ({
    dur: 1.8 + r() * 4.2,
    delay: -r() * 6,
    estrellas: [],
  }));
  for (let n = Math.round(ESTRELLAS_POR_CUADRADO * libre); n > 0; n--) {
    let mejor: [number, number] = [0, 0];
    let lejos = -1;
    for (let k = 0; k < 5; k++) {
      let x = r();
      let y = r() * aspecto;
      while (dentro(x, y)) {
        x = r();
        y = r() * aspecto;
      }
      let d = Infinity;
      for (const [px, py] of puestas) d = Math.min(d, (px - x) ** 2 + (py - y) ** 2);
      if (d > lejos) {
        lejos = d;
        mejor = [x, y];
      }
    }
    puestas.push(mejor);
    const t = r();
    const size = t < 0.48 ? 4.5 + r() * 3.5 : t < 0.85 ? 9 + r() * 5 : 16 + r() * 9;
    grupos[Math.floor(r() * GRUPOS_POR_CIELO)].estrellas.push({
      left: 1 + mejor[0] * 96,
      top: (mejor[1] / aspecto) * 100,
      size,
      halo: size >= 9,
      // Un leve giro distinto para cada una, así no se ven todas iguales.
      giro: Math.round(r() * 30 - 15),
      // Brillo base propio, así dentro de un grupo tampoco son todas iguales.
      brillo: 0.6 + r() * 0.4,
    });
  }
  return grupos;
}

// Un cielo por sección, con su semilla, la proporción alto/ancho de la
// sección medida a 390-412px (la del sobre es la de su bloque fijo, una
// pantalla) y la zona tapada por su imagen. La zona sale de la parte opaca de
// cada PNG (medida el 4 dic 2026: filas y columnas opacas en más del 80%),
// pasada a la sección (imagen al 92% del ancho, centrada; padding de 10vw
// arriba en la 3 y la fecha) y achicada ~3% por lado para que no queden
// huecos sin estrellas en los bordes irregulares. Si cambian las imágenes o
// los altos de las secciones, volver a medir.
const CIELOS = {
  invitacion: crearCielo(11, 1.63, [0.156, 0.843, 0.22, 1.37]),
  importante: crearCielo(22, 1.36, [0.152, 0.867, 0.09, 1.27]),
  ubicacion: crearCielo(33, 0.9, [0.16, 0.84, 0.24, 0.74]),
  sobre: crearCielo(44, 2.2),
  fecha: crearCielo(55, 1.43, [0.085, 0.915, 0.13, 1.3]),
  final: crearCielo(66, 0.9),
  // Franja del botón "Mira nuestros recuerdos" (solo clientes con galería).
  recuerdos: crearCielo(77, 0.24),
};

/** Estrella y degradado dorado, definidos UNA vez; cada estrella los usa con <use>. */
export function EstrellaDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="choco-oro" cx="50%" cy="46%" r="58%">
          <stop offset="0%" stopColor="#FFF4D6" />
          <stop offset="38%" stopColor="#F8D58A" />
          <stop offset="100%" stopColor={AMBAR} />
        </radialGradient>
        <symbol id="choco-estrella" viewBox="0 0 100 100">
          <polygon
            points={ESTRELLA_PUNTOS}
            fill="url(#choco-oro)"
            stroke="url(#choco-oro)"
            strokeWidth="9"
            strokeLinejoin="round"
          />
        </symbol>
      </defs>
    </svg>
  );
}

// Lo que el cielo se sale por arriba y por abajo de su sección, para que el
// halo de una estrella pegada al borde no quede cortado en seco (se mete en la
// sección vecina). A los costados recorta en el borde, así no hay scroll
// horizontal.
const CIELO_SANGRADO = 60;

/**
 * Capa de estrellas detrás del contenido de una sección. Va primera en la
 * sección (absoluta, sin z-index) y el contenido va después dentro de un
 * elemento posicionado (Aparecer), así queda encima.
 * `abajo={false}` en la última sección: si se saliera por abajo de la página,
 * agrandaría el scroll.
 *
 * Solo titila mientras la sección está en pantalla (o a menos de media
 * pantalla): fuera de ella lleva la clase choco-cielo-quieto, sin animación
 * (cada animación activa cuesta en cada cuadro, aunque no se vea).
 */
export function Cielo({ estrellas: grupos, abajo = true }: { estrellas: Grupo[]; abajo?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => el.classList.toggle("choco-cielo-quieto", !e.isIntersecting),
      { rootMargin: "50% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className="choco-cielo choco-cielo-quieto"
      aria-hidden="true"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: -CIELO_SANGRADO,
        bottom: abajo ? -CIELO_SANGRADO : 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, top: CIELO_SANGRADO, bottom: abajo ? CIELO_SANGRADO : 0 }}>
        {grupos.map((g, k) => (
          <div
            key={k}
            className="choco-grupo"
            style={{ "--dur": `${g.dur.toFixed(2)}s`, "--delay": `${g.delay.toFixed(2)}s` } as React.CSSProperties}
          >
            {g.estrellas.map((e, i) => (
              <span
                key={i}
                className="choco-estrella"
                style={{
                  top: `${e.top.toFixed(2)}%`,
                  left: `${e.left.toFixed(2)}%`,
                  width: `${e.size.toFixed(1)}px`,
                  height: `${e.size.toFixed(1)}px`,
                  opacity: e.brillo.toFixed(2),
                }}
              >
                {e.halo && <span className="choco-estrella-halo" />}
                <svg viewBox="0 0 100 100" style={{ transform: `rotate(${e.giro}deg)` }}>
                  <use href="#choco-estrella" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Aparición de secciones (4 dic 2026) ─────────────────────────────────────

/**
 * Fundido + subida de 26px cuando el contenido entra en pantalla, una sola vez
 * (IntersectionObserver). Envuelve el CONTENIDO de la sección, no la sección:
 * el cielo queda quieto detrás, y en el sobre va DENTRO del bloque fijo (si
 * envolviera la sección, el sticky quedaría atado al envoltorio y no se
 * fijaría nunca). Al terminar dispara un scroll sintético para que el sobre y
 * el perrito vuelvan a medir: si midieron durante la subida, quedaron 26px
 * corridos. Con "reducir movimiento" aparece sin animación (CHOCO_CSS).
 */
function Aparecer({
  children,
  style,
  sinFundido = false,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  /**
   * Solo la subida, sin fundido: para la sección 1, que aparece al abrir la
   * invitación y ya se descubre con el velo crema. Con fundido propio además,
   * debajo del velo se veía un instante el verde vacío y la apertura se
   * alargaba (~1,4s).
   */
  sinFundido?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setVisto(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`choco-aparecer${sinFundido ? " choco-sin-fundido" : ""}${visto ? " choco-visto" : ""}`}
      style={style}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === "transform") window.dispatchEvent(new Event("scroll"));
      }}
    >
      {children}
    </div>
  );
}

// ─── Componente principal ────────────────────────────────────────────────────

export default function InvitationChocolatada({
  demo = false,
  familia = ["Fam.", "Barrientos"],
  photosPath = DEMO_PHOTOS_PATH,
  musicSrc = MUSIC_SRC,
  evento = EVENTO_DEMO,
  confirmar,
  introBotonTop = "56%",
  recuerdosHref,
  ubicacion,
  imagenes,
}: {
  demo?: boolean;
  /**
   * Canción del vinilo. La demo usa /chocolatada-demo/music.mp3 (al 4 dic
   * 2026 no existe: el vinilo no hace nada y el flotante no aparece) y la
   * ruta cliente su audio.mp3.
   */
  musicSrc?: string;
  /**
   * Fotos propias de la invitación (postales del sobre: fondo-foto.png y
   * foto1..foto4.png). La demo usa /chocolatada-demo/photos y la ruta cliente
   * su carpeta (/chocolatada/fam-barrientos). Lo decorativo (portada,
   * secciones en imagen, sobre) sale siempre de la carpeta del demo.
   */
  photosPath?: string;
  /** Título de la portada en dos líneas. */
  familia?: [string, string];
  /** Fecha y hora del evento, las mismas que dice seccion-1.png. */
  evento?: EventoChocolatada;
  /**
   * Alto del botón "Abrir invitación" en % de su intro.png. La de la demo
   * tiene el título hasta la fila 1070 de 1920: el botón va al 56% (1075). La
   * de la Fam. Barrientos lo termina en la 920 y pasa 52% (4 dic 2026).
   */
  introBotonTop?: string;
  /**
   * WhatsApp del botón "Confirmar asistencia" (número sin "+" ni espacios, y
   * mensaje sin codificar). Sin ella, el número del negocio y un mensaje de
   * prueba (lo que usa la demo).
   */
  confirmar?: ConfirmarChocolatada;
  /**
   * Galería de recuerdos de la familia (4 dic 2026). Con ella, el sobre lleva
   * debajo el botón "Mira nuestros recuerdos". La demo no la pasa.
   */
  recuerdosHref?: string;
  /**
   * Enlaces de "Ver en maps" y "¿Cómo llegar?". Sin ella, los de siempre:
   * venueFor(demo, VENUE_FAM_BARRIENTOS) (la demo no la pasa).
   */
  ubicacion?: UbicacionChocolatada;
  /**
   * Imágenes personalizadas ya resueltas en el servidor: rol → URL (roles de
   * lib/slotsImagenes.ts: portada, seccion-1..4, fondo-foto, postal-1..5).
   * Opcional: sin él, o sin un rol, se usa la imagen de siempre (photosPath,
   * con la demo de respaldo donde ya la había), que además es el respaldo si
   * la del mapa no carga (26 dic 2026).
   */
  imagenes?: MapaImagenes;
}) {
  const [opened, setOpened] = useState(false);
  // La invitación se monta detrás de la portada ya desvanecida (ver abrir);
  // opened llega después, al sacar la portada.
  const [montada, setMontada] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const [velo, setVelo] = useState(false);
  const imagenesListas = useRef<Promise<unknown> | null>(null);
  const [audioOk, setAudioOk] = useState(false);
  const [seccion1Visible, setSeccion1Visible] = useState(true);
  // Registra el grupo de música desde el primer momento (ver "Música entre la
  // invitación y la galería"): al volver de la galería con la canción
  // sonando, el reproductor de la sección 1 se monta recién ~260ms después.
  useMusic(musicSrc, DESIGN_ID);
  useGuardarMusica(musicSrc);
  const alVerSeccion1 = useCallback((v: boolean) => setSeccion1Visible(v), []);

  // Al tocar "Abrir invitación" (y no antes: entrar a la página no descarga la
  // canción) se comprueba que el audio exista y se empieza a precargar en
  // segundo plano. No suena solo: recién al tocar el vinilo.
  //
  // Apertura (4 dic 2026; antes era un corte seco), en tres pasos sin nada
  // pesado mientras algo se mueve:
  //   1. la imagen de la portada se desvanece al crema de su fondo (SALIDA_MS);
  //   2. con la pantalla ya crema, la portada se cambia por un velo del mismo
  //      crema, quieto, y se monta la invitación debajo (es el trabajo pesado:
  //      ~80ms, ~350ms con la CPU 4x más lenta; se ve como un instante de crema);
  //   3. cuando las imágenes de arriba ya están decodificadas (o pasó
  //      ESPERA_IMAGENES_MS) y dos cuadros después de montar (ver el efecto de
  //      abajo), el velo se desvanece en VELO_MS, mientras la sección 1 sube
  //      con su Aparecer.
  // Probado: montando durante el fundido, el fundido se congelaba ~280ms; y
  // si el velo recién aparecía para desvanecerse, el navegador tenía que
  // pintar (y decodificar las imágenes de 1366px) toda la invitación en ese
  // momento y el fundido se salteaba: crema y, de golpe, la invitación. Por eso se piden y decodifican al tocar, en paralelo
  // con el fundido. Con "reducir movimiento" abre directo.
  const abrir = () => {
    if (saliendo) return;
    const decodificar = IMAGENES_ARRIBA.map((file) => {
      const img = new window.Image();
      // La misma URL que mostrará ImagenSeccion (slot "seccion-1" / "seccion-2").
      img.src = urlSlot(imagenes, file.replace(/\.png$/, ""), `${photosPath}/${file}`);
      return img.decode().catch(() => {});
    });
    imagenesListas.current = Promise.race([
      Promise.all(decodificar),
      new Promise((listo) => window.setTimeout(listo, ESPERA_IMAGENES_MS)),
    ]);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMontada(true);
      setOpened(true);
    } else {
      setSaliendo(true);
      window.setTimeout(() => setMontada(true), SALIDA_MS);
    }
    fetch(musicSrc, { method: "HEAD" })
      .then((r) => {
        const tipo = r.headers.get("content-type") ?? "";
        if (r.ok && !tipo.includes("text/html")) {
          precargarMusica(musicSrc, DESIGN_ID);
          setAudioOk(true);
        }
      })
      .catch(() => {});
  };

  // Volver desde la galería de recuerdos (4 dic 2026): su botón lleva a
  // /…#recuerdos. Ahí la invitación se abre sola (sin tener que tocar la
  // portada otra vez) y, ya abierta, baja hasta el botón de los recuerdos (ver
  // el efecto de opened). El hash se borra para que recargar la página
  // vuelva a mostrar la portada.
  const volverARecuerdos = useRef(false);
  useEffect(() => {
    // Lo guardado al recargar solo lo usa la galería: acá se descarta.
    leerMusicaGuardada(musicSrc);
    // También se vuelve con la flecha "atrás" del navegador (sin el hash): si
    // la canción viene sonando desde la galería, se trata igual.
    if (!recuerdosHref || (window.location.hash !== "#recuerdos" && !musicaSonando(musicSrc))) return;
    // En el cuadro siguiente: abrir cambia estado, y no se hace en el cuerpo
    // del efecto (además, en desarrollo el efecto corre dos veces).
    const id = requestAnimationFrame(() => {
      volverARecuerdos.current = true;
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      abrir();
    });
    return () => cancelAnimationFrame(id);
    // Solo al montar: abrir cambia en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Paso 3 de la apertura: con la invitación ya montada y pintada.
  useEffect(() => {
    if (!montada || opened) return;
    let id = 0;
    let vigente = true;
    (imagenesListas.current ?? Promise.resolve()).then(() => {
      if (!vigente) return;
      id = requestAnimationFrame(() => {
        id = requestAnimationFrame(() => {
          setVelo(true);
          setOpened(true);
        });
      });
    });
    return () => {
      vigente = false;
      cancelAnimationFrame(id);
    };
  }, [montada, opened]);

  // Con la portada cerrada no hay scroll; al abrir, el scroll continuo
  // empieza desde la sección 1 (seccion-1.png).
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    if (opened) {
      window.scrollTo(0, 0);
      if (volverARecuerdos.current) {
        volverARecuerdos.current = false;
        document.getElementById("recuerdos")?.scrollIntoView({ block: "center" });
      }
      // globals.css pone overflow-x: hidden en body, y eso lo vuelve un
      // contenedor de scroll: el position: sticky de la sección 4 quedaba
      // pegado al body (que no scrollea) y no se fijaba nunca. clip recorta
      // igual lo que se sale de costado pero no crea contenedor de scroll.
      // (Safari < 16 no conoce clip: ahí queda hidden y las postales igual
      // suben con el scroll, solo que sin fijarse.)
      const prevX = body.style.overflowX;
      body.style.overflowX = "clip";
      // Sin scroll anchoring: cuando el sobre saca su tramo de scroll
      // (colapsar en useProgresoTira), la corrección la hace el código; si
      // además corrigiera el navegador, el scroll se movería el doble.
      const prevAnchor = html.style.overflowAnchor;
      html.style.overflowAnchor = "none";
      return () => {
        body.style.overflowX = prevX;
        html.style.overflowAnchor = prevAnchor;
      };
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
    <div
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 430,
        margin: "0 auto",
        background: montada ? SECTION_GREEN : CREAM,
      }}
    >
      <style>{CHOCO_CSS}</style>
      {demo && <DemoBanner />}
      {montada && (
        <>
          <EstrellaDefs />
          <Seccion1 photosPath={photosPath} imagenes={imagenes} hora={evento.hora} musicSrc={musicSrc} audioOk={audioOk} onVisible={alVerSeccion1} />
          <Seccion2 photosPath={photosPath} imagenes={imagenes} />
          <Seccion3 demo={demo} photosPath={photosPath} imagenes={imagenes} ubicacion={ubicacion} />
          <Seccion4 photosPath={photosPath} imagenes={imagenes} recuerdosHref={recuerdosHref} />
          <SeccionFecha photosPath={photosPath} imagenes={imagenes} eventoIso={evento.iso} confirmar={confirmar ?? confirmarDemo(familia)} />
          <SeccionFinal />
          {audioOk && <ViniloFlotante src={musicSrc} visible={!seccion1Visible} />}
        </>
      )}
      {!montada && (
        <Gate familia={familia} photosPath={photosPath} imagenes={imagenes} botonTop={introBotonTop} saliendo={saliendo} onOpen={abrir} />
      )}
      {/* El mismo elemento pasa de quieto a desvanecerse (ver abrir). */}
      {montada && (!opened || velo) && (
        <div
          className={opened ? "choco-velo" : "choco-velo choco-velo-quieto"}
          aria-hidden="true"
          onAnimationEnd={() => setVelo(false)}
        />
      )}
    </div>
  );
}

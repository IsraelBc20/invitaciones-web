"use client";

// Diseño Conejito (baby shower, 14 dic 2026). Cada sección es una imagen
// completa de 1080x1920 (public/babyshower/conejito-demo/photos/conejitoN.png)
// con los elementos interactivos encima, posicionados en % de la imagen y con
// tamaños en `cqw` (ancho del contenedor), así caen en la misma zona en
// cualquier ancho. Si se cambia una imagen, hay que volver a medir las zonas.
//
// Demo (/conejito) y cliente (/conejito/kai-ming) comparten imágenes, video y
// botón y canción; solo cambian el WhatsApp del RSVP y los datos de la alcancía
// (DATOS_DEMO / CLIENTES).

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { Check, Copy, Heart, MapPin, Music, Send, VolumeX, X } from "lucide-react";
import WhatsAppButton from "@/app/components/shared/WhatsAppButton";
import { precargarMusica, useMusic } from "@/app/components/shared/useMusic";

// ─── Datos editables ─────────────────────────────────────────────────────────

export const DESIGN_ID = "conejito";

/** Imágenes, video y botón del diseño (compartidos por demo y clientes). */
const PHOTOS = "/babyshower/conejito-demo/photos";

/** Fecha del baby shower: 19 dic 2026, 4:00 p.m. hora Perú. */
const EVENTO_ISO = "2026-12-19T16:00:00-05:00";

// Formato "search" con coordenadas: abre directo en Google Maps (el enlace
// corto maps.app.goo.gl mostraba el diálogo "Abrir con...").
const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=-11.489474,-77.206253";

/** Canción de fondo (demo y clientes). Arranca con "Abrir Invitación". */
const MUSIC_SRC = `${PHOTOS}/conejito.mp3`;

/**
 * Mensaje prellenado del botón "Confirmar" (sección 5), dirigido a la mamá.
 * Lleva emojis por pedido expreso del usuario (14 dic 2026): es una excepción a
 * la regla del proyecto, como el mensaje de fam-barrientos. Van como códigos
 * Unicode para que el archivo no tenga emojis escritos:
 *   \u{1F970} = cara con corazones · \u{1F499} = corazón azul
 *   \u{1F37C} = biberón · \u2728 = destellos
 * Los \n son saltos de línea; Rsvp lo codifica con encodeURIComponent.
 */
const MENSAJE_RSVP =
  "¡Hola, Mei! \u{1F970}\n" +
  "Muchas gracias por la invitación.\n" +
  "¡Claro que estaré presente para acompañarte en este momento tan especial! \u{1F499}\n" +
  "Te deseo muchísimas felicidades en esta hermosa etapa que comienzas junto a Kai Ming.\n" +
  "¡Que venga llena de mucho amor, alegría y bendiciones! \u{1F37C}\u2728";

/** WhatsApp del negocio, para el botón del banner de demo. */
const WHATSAPP_NEGOCIO = "51993092110";

interface DatosInvitacion {
  /** WhatsApp del botón "Confirmar": código de país + número, sin "+". */
  whatsapp: string;
  /** Imagen del QR de Yape. */
  qrSrc: string;
  /** Número de Yape (se muestra y se copia tal cual). */
  yape: string;
  /** null = no mostrar la parte de cuenta bancaria. */
  cuenta: { numero: string; cci: string } | null;
}

/** Demo: datos FICTICIOS. */
const DATOS_DEMO: DatosInvitacion = {
  whatsapp: "51993092110",
  qrSrc: `${PHOTOS}/qr-yape.png`,
  yape: "993092110",
  cuenta: { numero: "191-1234567890-0-12", cci: "002-191-001234567890-12" },
};

/** Clientes reales, por slug de su ruta (/conejito/<slug>). */
const CLIENTES: Record<string, DatosInvitacion> = {
  "kai-ming": {
    whatsapp: "51992841590",
    qrSrc: "/babyshower/conejito/kai-ming/qr-yape.png",
    yape: "992841590",
    cuenta: null,
  },
};

// ─── Estilo ──────────────────────────────────────────────────────────────────

/** Marrón de los textos de las imágenes (muestreado de conejito3.png). */
const BROWN = "#6B3B14";
/** Crema de las tarjetas de las imágenes. */
const CREAM = "#FEF4ED";
const BLUE = "#4A7C9B";
/** Fondo del contenedor: no se ve, las secciones van pegadas. */
const PAGE_BG = "#FBF3EA";

/** Fuentes de Google (las carga app/conejito/layout.tsx). */
const HAND_FONT = '"Patrick Hand", "Comic Sans MS", cursive';
const SANS_FONT = '"Quicksand", "DM Sans", system-ui, sans-serif';

const CSS = `
@keyframes conejito-pop { from { opacity: 0; transform: translateY(16px) scale(0.96); } to { opacity: 1; transform: none; } }
@keyframes conejito-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes conejito-latido { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.04); } }
.conejito-alcancia { animation: conejito-latido 2.4s ease-in-out infinite; transition: filter 0.2s; }
.conejito-alcancia:hover { filter: brightness(1.05); }
.conejito-alcancia:active { transform: scale(0.97); }
.conejito-btn { transition: transform 0.15s, filter 0.15s; }
.conejito-btn:hover { filter: brightness(1.08); }
.conejito-btn:active { transform: scale(0.96); }
@keyframes conejito-giro { to { transform: rotate(360deg); } }
.conejito-girar { animation: conejito-giro 3.5s linear infinite; }
.conejito-cerrar { border-radius: 10px; }
.conejito-cerrar:focus-visible { outline: 2px solid ${BLUE}; outline-offset: 0; }
@media (prefers-reduced-motion: reduce) {
  .conejito-alcancia, .conejito-girar { animation: none; }
  .conejito-anim { animation: none !important; transition: none !important; }
}
`;

/** Contenedor de cada sección: la imagen a lo ancho y las capas encima. */
function Seccion({
  n,
  alt,
  children,
  lazy = true,
}: {
  n: number;
  alt: string;
  children?: React.ReactNode;
  lazy?: boolean;
}) {
  return (
    <section style={{ position: "relative", width: "100%", containerType: "inline-size" }}>
      <Image
        src={`${PHOTOS}/conejito${n}.png`}
        alt={alt}
        width={1080}
        height={1920}
        sizes="(max-width: 430px) 100vw, 430px"
        loading={lazy ? "lazy" : "eager"}
        style={{ display: "block", width: "100%", height: "auto" }}
      />
      {children}
    </section>
  );
}

// ─── Banner de demo ──────────────────────────────────────────────────────────

function DemoBanner() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  const waLink = `https://wa.me/${WHATSAPP_NEGOCIO}?text=${encodeURIComponent(
    "¡Hola! Me gusta el diseño Conejito y quiero una invitación de baby shower como esta."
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
        zIndex: 120,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        padding: "10px 40px 10px 14px",
        background: "rgba(74, 124, 155, 0.94)",
        backdropFilter: "blur(8px)",
        color: "#ffffff",
        fontFamily: SANS_FONT,
        fontWeight: 600,
        fontSize: 12,
        letterSpacing: "0.02em",
      }}
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <Heart size={14} aria-hidden="true" />
        Esta es una demo — ¿Te gusta este diseño?
      </span>
      <WhatsAppButton href={waLink} compact />
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Cerrar aviso de demo"
        style={{
          position: "absolute",
          right: 4,
          top: "50%",
          transform: "translateY(-50%)",
          background: "transparent",
          border: 0,
          color: "#ffffff",
          cursor: "pointer",
          padding: 10,
          display: "flex",
        }}
      >
        <X size={18} />
      </button>
    </div>
  );
}

// ─── Intro con video ─────────────────────────────────────────────────────────
//
// Va en el flujo de la página, ARRIBA de la sección 1 (100svh). Al abrir, la
// página baja sola hasta la sección 1 (DESCENSO_MS) y en ese momento la intro
// se desmonta y el scroll vuelve a 0 en el mismo cuadro: la sección 1 queda
// donde estaba, sin salto, y ya no hay nada arriba a lo que volver. Recargando
// la página la intro vuelve a aparecer.

const DESCENSO_MS = 1100;

/** Azul cielo del video (promedio del cielo de intro-poster.jpg). */
const SKY = "#B8D1E3";

function Intro({ onOpen, bajando }: { onOpen: () => void; bajando: boolean }) {
  return (
    <section
      aria-label="Una pequeña bendición está en camino"
      style={{
        position: "relative",
        height: "100svh",
        overflow: "hidden",
        background: SKY,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        touchAction: "none",
      }}
    >
      {/* Caja con la proporción exacta del video (9:16): el video se ve
          completo (contain) y el botón se ubica en % del video, no de la
          pantalla, así nunca tapa el texto que trae el video. */}
      <div
        style={{
          position: "relative",
          width: "min(100%, calc(100svh * 9 / 16))",
          aspectRatio: "9 / 16",
          maxHeight: "100%",
          background: `url(${PHOTOS}/intro-poster.jpg) center / contain no-repeat`,
        }}
      >
        <video
          src={`${PHOTOS}/intro.mp4`}
          poster={`${PHOTOS}/intro-poster.jpg`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            // El texto del video termina cerca del 56%; el pasto empieza en el 82%.
            top: "68%",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <button
            type="button"
            className="conejito-btn"
            onClick={onOpen}
            disabled={bajando}
            style={{
              background: BLUE,
              color: "#ffffff",
              border: 0,
              borderRadius: 999,
              padding: "15px 38px",
              fontFamily: SANS_FONT,
              fontWeight: 700,
              fontSize: "clamp(16px, 4.6vw, 19px)",
              letterSpacing: "0.03em",
              boxShadow: "0 8px 24px rgba(40, 80, 110, 0.35)",
              cursor: "pointer",
            }}
          >
            Abrir Invitación
          </button>
        </div>
      </div>
    </section>
  );
}

/** Lleva la página a `destino` (px) en `ms`, con easeInOutCubic. */
function bajarA(destino: number, ms: number, alTerminar: () => void) {
  const desde = window.scrollY;
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducido || ms <= 0) {
    window.scrollTo(0, destino);
    alTerminar();
    return;
  }
  const t0 = performance.now();
  const paso = (ahora: number) => {
    const t = Math.min(1, (ahora - t0) / ms);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    window.scrollTo(0, desde + (destino - desde) * e);
    if (t < 1) requestAnimationFrame(paso);
    else alTerminar();
  };
  requestAnimationFrame(paso);
}

// ─── Sección 3: contador + ubicación ─────────────────────────────────────────

function useCuentaRegresiva(iso: string) {
  // null hasta montar: calcularlo en el render inicial rompe la hidratación.
  const [resto, setResto] = useState<number | null>(null);
  useEffect(() => {
    const fin = new Date(iso).getTime();
    const tick = () => setResto(Math.max(0, fin - Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [iso]);
  const s = Math.floor((resto ?? 0) / 1000);
  return {
    dias: Math.floor(s / 86400),
    horas: Math.floor((s % 86400) / 3600),
    minutos: Math.floor((s % 3600) / 60),
    segundos: s % 60,
  };
}

const dos = (n: number) => String(n).padStart(2, "0");

function Contador() {
  const t = useCuentaRegresiva(EVENTO_ISO);
  const partes = [
    { valor: t.dias, label: "Días" },
    { valor: t.horas, label: "Horas" },
    { valor: t.minutos, label: "Min" },
    { valor: t.segundos, label: "Seg" },
  ];
  return (
    <div
      role="timer"
      aria-label={`Faltan ${t.dias} días, ${t.horas} horas, ${t.minutos} minutos y ${t.segundos} segundos`}
      style={{
        position: "absolute",
        // Zona libre bajo "SOLO FALTA" (≈ 22% a 39% de la imagen).
        top: "23.5%",
        left: "14%",
        right: "14%",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        color: BROWN,
      }}
    >
      {partes.map((p, i) => (
        <div key={p.label} style={{ display: "flex", alignItems: "flex-start" }}>
          <div style={{ textAlign: "center", minWidth: "12cqw" }}>
            <div style={{ fontFamily: HAND_FONT, fontSize: "12.5cqw", lineHeight: 1 }}>{dos(p.valor)}</div>
            <div
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 700,
                fontSize: "3.1cqw",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginTop: "1.2cqw",
              }}
            >
              {p.label}
            </div>
          </div>
          {i < partes.length - 1 && (
            <span
              aria-hidden="true"
              style={{ fontFamily: HAND_FONT, fontSize: "10cqw", lineHeight: "12.5cqw", margin: "0 0.6cqw", opacity: 0.7 }}
            >
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

const botonMarron: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "1.8cqw",
  background: BROWN,
  color: CREAM,
  border: 0,
  borderRadius: 999,
  padding: "2.8cqw 7cqw",
  fontFamily: SANS_FONT,
  fontWeight: 700,
  fontSize: "4.2cqw",
  letterSpacing: "0.03em",
  textDecoration: "none",
  boxShadow: "0 4px 14px rgba(107, 59, 20, 0.25)",
  cursor: "pointer",
};

// ─── Modal de la alcancía ────────────────────────────────────────────────────

async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // Respaldo para navegadores sin Clipboard API (o sin https).
    const ta = document.createElement("textarea");
    ta.value = texto;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

function FilaCopiar({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  const [copiado, setCopiado] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const alCopiar = async () => {
    if (!(await copiar(valor))) return;
    setCopiado(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopiado(false), 1800);
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "#ffffff",
        border: `1px solid rgba(107, 59, 20, 0.18)`,
        borderRadius: 14,
        padding: "10px 10px 10px 14px",
        textAlign: "left",
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", opacity: 0.7 }}>
          {etiqueta}
        </div>
        <div style={{ fontSize: 15, fontWeight: 700, overflowWrap: "anywhere" }}>{valor}</div>
      </div>
      <button
        type="button"
        className="conejito-btn"
        onClick={alCopiar}
        aria-label={`Copiar ${etiqueta}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          flexShrink: 0,
          background: copiado ? "#3E8E5A" : BLUE,
          color: "#ffffff",
          border: 0,
          borderRadius: 999,
          padding: "8px 12px",
          fontFamily: SANS_FONT,
          fontWeight: 700,
          fontSize: 12.5,
          cursor: "pointer",
          minWidth: 92,
          justifyContent: "center",
        }}
      >
        {copiado ? <Check size={14} /> : <Copy size={14} />}
        {copiado ? "Copiado" : "Copiar"}
      </button>
      <span aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        {copiado ? `${etiqueta} copiado` : ""}
      </span>
    </div>
  );
}

function QrYape({ src }: { src: string }) {
  const [falta, setFalta] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // Un error antes de hidratar no dispara onError: se revisa al montar.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFalta(true);
  }, []);

  if (falta) {
    return (
      <div
        style={{
          width: 190,
          height: 190,
          margin: "0 auto",
          display: "grid",
          placeItems: "center",
          border: `2px dashed rgba(107, 59, 20, 0.35)`,
          borderRadius: 14,
          fontSize: 12,
          padding: 12,
          opacity: 0.8,
        }}
      >
        Aquí va el QR de Yape
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt="Código QR de Yape"
      onError={() => setFalta(true)}
      style={{
        display: "block",
        width: 190,
        height: 190,
        objectFit: "contain",
        margin: "0 auto",
        background: "#ffffff",
        borderRadius: 14,
        padding: 8,
        boxShadow: "0 2px 10px rgba(107, 59, 20, 0.12)",
      }}
    />
  );
}

function ModalAlcancia({ datos, onClose }: { datos: DatosInvitacion; onClose: () => void }) {
  const cerrarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prev = [html.style.overflow, body.style.overflow];
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    const previo = document.activeElement as HTMLElement | null;
    cerrarRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prev[0];
      body.style.overflow = prev[1];
      previo?.focus();
    };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="conejito-anim"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 130,
        background: "rgba(30, 20, 10, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 18,
        animation: "conejito-fade 0.25s ease-out",
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="alcancia-titulo"
        onClick={(e) => e.stopPropagation()}
        className="conejito-anim"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 360,
          maxHeight: "calc(100svh - 36px)",
          overflowY: "auto",
          background: CREAM,
          color: BROWN,
          border: `2px solid ${BROWN}`,
          borderRadius: 24,
          padding: "28px 20px 22px",
          textAlign: "center",
          fontFamily: SANS_FONT,
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.3)",
          animation: "conejito-pop 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)",
        }}
      >
        <button
          ref={cerrarRef}
          type="button"
          className="conejito-cerrar"
          onClick={onClose}
          aria-label="Cerrar"
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            background: "transparent",
            border: 0,
            color: BROWN,
            padding: 8,
            cursor: "pointer",
            display: "flex",
          }}
        >
          <X size={22} />
        </button>

        <h2 id="alcancia-titulo" style={{ fontFamily: HAND_FONT, fontWeight: 400, fontSize: 34, lineHeight: 1.1, margin: 0 }}>
          Alcancía de Kai
        </h2>
        <p style={{ fontSize: 14, lineHeight: 1.5, margin: "8px 0 18px" }}>
          Gracias por tu cariño. Puedes hacer tu aporte por Yape
          {datos.cuenta ? " o por transferencia" : ""}.
        </p>

        <QrYape src={datos.qrSrc} />

        <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
          <FilaCopiar etiqueta="Yape" valor={datos.yape} />
          {datos.cuenta && (
            <>
              <FilaCopiar etiqueta="Cuenta bancaria" valor={datos.cuenta.numero} />
              <FilaCopiar etiqueta="CCI" valor={datos.cuenta.cci} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Sección 5: RSVP ─────────────────────────────────────────────────────────

function Rsvp({ whatsapp }: { whatsapp: string }) {
  const href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(MENSAJE_RSVP)}`;
  return (
    <div
      style={{
        position: "absolute",
        // Centrado en la zona libre de la tarjeta, bajo el texto (≈ 54% a 69%).
        top: "58.5%",
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <a href={href} target="_blank" rel="noopener noreferrer" className="conejito-btn" style={botonMarron}>
        <Send size="1em" aria-hidden="true" />
        Confirmar
      </a>
    </div>
  );
}

// ─── Música ──────────────────────────────────────────────────────────────────

/**
 * Botón flotante de la canción (abajo a la derecha, dentro de la columna de
 * 430px). Mientras suena, el ícono gira despacio; en pausa queda quieto y
 * cambia a VolumeX. Si el navegador bloqueó el play() del botón de abrir,
 * queda en pausa y un toque aquí la arranca.
 */
function MusicaFab({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      className="conejito-btn"
      onClick={onToggle}
      aria-pressed={playing}
      aria-label={playing ? "Pausar música" : "Reproducir música"}
      style={{
        position: "fixed",
        bottom: "max(16px, env(safe-area-inset-bottom))",
        right: "max(16px, calc((100vw - 430px) / 2 + 16px))",
        zIndex: 110,
        width: 48,
        height: 48,
        borderRadius: "50%",
        border: `2px solid ${CREAM}`,
        background: playing ? BLUE : "rgba(107, 59, 20, 0.85)",
        color: "#ffffff",
        display: "grid",
        placeItems: "center",
        boxShadow: "0 6px 18px rgba(0, 0, 0, 0.22)",
        cursor: "pointer",
        transition: "background 0.25s",
      }}
    >
      {playing ? (
        <Music size={22} className="conejito-girar" aria-hidden="true" />
      ) : (
        <VolumeX size={22} aria-hidden="true" />
      )}
    </button>
  );
}

// ─── Componente principal ────────────────────────────────────────────────────

export default function InvitationConejito({
  demo = false,
  cliente,
}: {
  demo?: boolean;
  /** Slug del cliente en CLIENTES (p. ej. "kai-ming"). Sin él, datos de la demo. */
  cliente?: string;
}) {
  const datos = (cliente && CLIENTES[cliente]) || DATOS_DEMO;
  // intro (scroll bloqueado) → bajando (animación hacia la sección 1) →
  // abierta (la intro ya no existe). No hay vuelta atrás salvo recargando.
  const [fase, setFase] = useState<"intro" | "bajando" | "abierta">("intro");
  const [modal, setModal] = useState(false);
  const cerrarModal = useCallback(() => setModal(false), []);
  const introRef = useRef<HTMLDivElement>(null);

  // Al recargar, el navegador restauraría el scroll anterior (por debajo de la
  // intro): se arranca siempre arriba de todo.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  // Mientras está la intro, el invitado no puede hacer scroll (el descenso al
  // abrir es programático y sí funciona). overflow: hidden no alcanza en iOS,
  // por eso también se cancelan la rueda, el arrastre y las teclas.
  useEffect(() => {
    if (fase === "abierta") return;
    const html = document.documentElement;
    const body = document.body;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    const bloquear = (e: Event) => e.preventDefault();
    const teclas = (e: KeyboardEvent) => {
      if ([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
        const el = e.target as HTMLElement;
        if (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA") e.preventDefault();
      }
    };
    window.addEventListener("wheel", bloquear, { passive: false });
    window.addEventListener("touchmove", bloquear, { passive: false });
    window.addEventListener("keydown", teclas);
    return () => {
      html.style.overflow = "";
      body.style.overflow = "";
      window.removeEventListener("wheel", bloquear);
      window.removeEventListener("touchmove", bloquear);
      window.removeEventListener("keydown", teclas);
    };
  }, [fase]);

  // Al desmontar la intro, la sección 1 sube 100svh en el documento: en el
  // mismo cuadro (antes de pintar) se lleva el scroll a 0 y queda quieta.
  useLayoutEffect(() => {
    if (fase === "abierta") window.scrollTo(0, 0);
  }, [fase]);

  const musica = useMusic(MUSIC_SRC, DESIGN_ID);

  const abrir = () => {
    if (fase !== "intro") return;
    // Dentro del mismo toque: los navegadores móviles solo dejan sonar audio
    // si el play() sale de un gesto del usuario. precargarMusica crea el audio
    // (preload "auto") y empieza a bajarlo; si el play() se rechaza, el FAB
    // queda en pausa y un toque ahí la arranca.
    precargarMusica(MUSIC_SRC, DESIGN_ID);
    musica.play();
    const alto = introRef.current?.offsetHeight ?? window.innerHeight;
    setFase("bajando");
    bajarA(alto, DESCENSO_MS, () => setFase("abierta"));
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 430,
        margin: "0 auto",
        minHeight: "100svh",
        background: PAGE_BG,
        overflowX: "hidden",
        fontFamily: SANS_FONT,
      }}
    >
      <style>{CSS}</style>
      {demo && <DemoBanner />}

      {fase !== "abierta" && (
        <div ref={introRef}>
          <Intro onOpen={abrir} bajando={fase === "bajando"} />
        </div>
      )}

      {/* Las 6 imágenes pegadas, sin separación: ya traen su propio fondo.
          inert mientras está la intro: el teclado no entra a lo de abajo. */}
      <main inert={fase === "intro"} style={{ display: "flex", flexDirection: "column" }}>
        <Seccion n={1} lazy={false} alt="Kai Ming. El pequeño guerrero dragón está en camino" />
        <Seccion n={2} alt="Baby Shower de Kai Ming" />

        <Seccion n={3} alt="Solo falta. 19 de diciembre, 4:00 p.m., La casa del Maestro">
          <Contador />
          <div style={{ position: "absolute", top: "77.5%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="conejito-btn" style={botonMarron}>
              <MapPin size="1em" aria-hidden="true" />
              Ver Ubicación
            </a>
          </div>
        </Seccion>

        <Seccion n={4} alt="Un detalle para Kai. Lo que más necesita: pañales talla M o G, ropita de 3 a 9 meses, cuidado e higiene">
          <button
            type="button"
            className="conejito-alcancia"
            onClick={() => setModal(true)}
            aria-haspopup="dialog"
            aria-label="Alcancía para Kai: si prefieres hacer un aporte, toca aquí"
            style={{
              position: "absolute",
              // Zona libre entre el texto y "Lo que más necesita Kai" (≈ 56% a 69%).
              top: "56.5%",
              left: "12%",
              width: "76%",
              padding: 0,
              border: 0,
              background: "transparent",
              cursor: "pointer",
            }}
          >
            <Image
              src={`${PHOTOS}/boton-modal.png`}
              alt=""
              width={773}
              height={209}
              sizes="(max-width: 430px) 76vw, 330px"
              style={{ display: "block", width: "100%", height: "auto" }}
            />
          </button>
        </Seccion>

        <Seccion n={5} alt="¿Nos acompañas? Confírmanos tu asistencia antes del 17 de diciembre">
          <Rsvp whatsapp={datos.whatsapp} />
        </Seccion>

        <Seccion n={6} alt="Te esperamos" />
      </main>

      {fase !== "intro" && <MusicaFab playing={musica.playing} onToggle={musica.toggle} />}
      {modal && <ModalAlcancia datos={datos} onClose={cerrarModal} />}
    </div>
  );
}

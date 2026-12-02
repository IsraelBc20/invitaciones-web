"use client";

// Diseño "Chocolatada" (2 dic 2026): invitación navideña para reuniones
// familiares. Por ahora solo existe la portada (Gate); al abrirla se muestra
// un placeholder hasta que se armen las demás secciones.

import { useState } from "react";
import { Snowflake } from "lucide-react";
import WhatsAppButton from "@/app/components/shared/WhatsAppButton";

const WHATSAPP = "51993092110";
const DEMO_PHOTOS_PATH = "/chocolatada-demo/photos";

// Paleta
const CREAM = "#FFF4E8";
const GREEN = "#2E7D32";
const GREEN_DARK = "#1B3A2B";
const RED = "#C62828";
const GOLD = "#C9A04C";

const TITLE_FONT = '"ClickerScript", cursive';
const BUTTON_FONT = '"Lathusca", "ClickerScript", serif';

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
        position: "relative",
        width: "100%",
        height: "100svh",
        overflow: "hidden",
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
          ocupan ~47,7% del ancho + 230px desde arriba). */}
      <img
        src={`${DEMO_PHOTOS_PATH}/portada-cocina.png`}
        alt="Señora preparando chocolate caliente junto a su bulldog"
        draggable={false}
        style={{
          position: "absolute",
          right: 0,
          bottom: 0,
          height: `min(42svh, 360px, calc(100svh - min(100vw, 430px) * ${GUIRNALDA_RATIO} - 230px))`,
          width: "auto",
          maxWidth: "62%",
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
          paddingTop: `calc(min(100vw, 430px) * ${GUIRNALDA_RATIO} + 4px)`,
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
            // Doble trazo verde-rojo: la sombra roja desplazada asoma abajo a
            // la derecha y un filo fino arriba a la izquierda.
            textShadow: `3px 3px 0 ${RED}, 2px 2px 0 ${RED}, -1px -1px 0 ${RED}`,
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

// ─── Placeholder de las secciones ────────────────────────────────────────────

function Proximamente({ familia }: { familia: [string, string] }) {
  return (
    <section
      style={{
        minHeight: "100svh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        padding: 24,
        textAlign: "center",
        background: CREAM,
        color: GREEN_DARK,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <Snowflake size={32} color={GOLD} aria-hidden="true" />
      <p style={{ fontFamily: TITLE_FONT, fontSize: 44, color: GREEN, lineHeight: 1 }}>
        {familia.join(" ")}
      </p>
      <p style={{ fontSize: 15 }}>Invitación abierta - secciones próximamente</p>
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

  return (
    <div style={{ width: "100%", maxWidth: 430, margin: "0 auto", background: CREAM }}>
      {demo && <DemoBanner />}
      {opened ? (
        <Proximamente familia={familia} />
      ) : (
        <Gate familia={familia} onOpen={() => setOpened(true)} />
      )}
    </div>
  );
}

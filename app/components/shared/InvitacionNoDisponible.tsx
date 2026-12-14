import Link from "next/link";
import { CalendarCheck } from "lucide-react";

// Pantalla para invitaciones de cliente cuyo evento ya pasó (ver
// lib/invitacionesInactivas.ts). Va en position: fixed a pantalla completa
// porque globals.css pinta el <body> oscuro y centrado a 430px. Usa la
// estética del catálogo (fondo claro, Playfair Display + DM Sans).

const FONT = "'DM Sans', 'Segoe UI', Arial, sans-serif";
const SERIF = "'Playfair Display', Georgia, 'Times New Roman', serif";

export default function InvitacionNoDisponible() {
  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        overflowY: "auto",
        background: "#f8f8f8",
        color: "#1a1a1a",
        fontFamily: FONT,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 24px",
      }}
    >
      <div style={{ maxWidth: 420, width: "100%", textAlign: "center" }}>
        <div
          aria-hidden
          style={{
            width: 72,
            height: 72,
            margin: "0 auto 28px",
            borderRadius: "50%",
            background: "#ffffff",
            boxShadow: "0 6px 24px rgba(0,0,0,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CalendarCheck size={32} strokeWidth={1.5} color="#1a1a1a" />
        </div>
        <h1
          style={{
            fontFamily: SERIF,
            fontWeight: 600,
            fontSize: "clamp(26px, 7vw, 34px)",
            lineHeight: 1.2,
            margin: "0 0 16px",
            color: "#1a1a1a",
          }}
        >
          Esta invitación ya no está disponible
        </h1>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: "#555555", margin: "0 0 32px" }}>
          El gran día ya se celebró. Gracias por haber sido parte de un momento
          tan especial: los recuerdos se quedan para siempre.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            background: "#1a1a1a",
            color: "#ffffff",
            textDecoration: "none",
            fontWeight: 500,
            fontSize: 15,
            padding: "14px 32px",
            borderRadius: 50,
          }}
        >
          Ver nuestro catálogo
        </Link>
      </div>
    </main>
  );
}

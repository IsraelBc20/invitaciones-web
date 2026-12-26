"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ADMIN } from "./AdminShell";

export default function CerrarSesion() {
  const [saliendo, setSaliendo] = useState(false);

  async function salir() {
    setSaliendo(true);
    try {
      await createClient().auth.signOut();
    } finally {
      // Navegación completa para que proxy.ts vea las cookies ya borradas.
      window.location.assign("/admin/login");
    }
  }

  return (
    <button
      type="button"
      onClick={salir}
      disabled={saliendo}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "8px 14px",
        fontSize: 14,
        fontWeight: 600,
        fontFamily: "inherit",
        color: ADMIN.ink,
        background: "#fff",
        border: `1px solid ${ADMIN.border}`,
        borderRadius: 8,
        cursor: saliendo ? "wait" : "pointer",
        opacity: saliendo ? 0.7 : 1,
      }}
    >
      <LogOut size={16} />
      {saliendo ? "Cerrando..." : "Cerrar sesión"}
    </button>
  );
}

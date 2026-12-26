// Panel de administración (/admin) — etapa 1: solo saludo y cierre de sesión.
// proxy.ts ya bloquea el acceso sin sesión; esta página vuelve a comprobarlo en
// el servidor (defensa en profundidad) antes de mostrar nada.

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ADMIN, AdminBodyStyle, NEGOCIO } from "./AdminShell";
import CerrarSesion from "./CerrarSesion";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  return (
    <div style={{ minHeight: "100svh" }}>
      <AdminBodyStyle />

      <header
        style={{
          background: ADMIN.card,
          borderBottom: `1px solid ${ADMIN.border}`,
        }}
      >
        <div
          style={{
            maxWidth: 960,
            margin: "0 auto",
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ fontSize: 13, color: ADMIN.muted }}>{NEGOCIO}</div>
            <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0, fontFamily: "inherit" }}>
              Panel de administración
            </h1>
          </div>
          <CerrarSesion />
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: "0 auto", padding: "24px 16px" }}>
        <p style={{ fontSize: 16, margin: "0 0 20px", fontFamily: "inherit" }}>
          Hola, <strong style={{ wordBreak: "break-all" }}>{user.email}</strong>
        </p>

        <div
          style={{
            background: ADMIN.card,
            border: `1px dashed ${ADMIN.border}`,
            borderRadius: 12,
            padding: "32px 20px",
            textAlign: "center",
            color: ADMIN.muted,
            fontSize: 15,
          }}
        >
          Aquí irá la lista de invitaciones (próximamente)
        </div>
      </main>
    </div>
  );
}

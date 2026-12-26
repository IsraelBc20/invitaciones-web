"use client";

// Login del panel (/admin/login) con Supabase Auth (correo + contraseña).
// El registro público está cerrado: el usuario admin se crea a mano en Supabase.
// proxy.ts redirige aquí a quien entre a /admin sin sesión, y manda a /admin a
// quien ya tenga sesión.

import { useState, type FormEvent } from "react";
import { Loader2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ADMIN, AdminBodyStyle, NEGOCIO } from "../AdminShell";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (cargando) return;
    setError(null);
    setCargando(true);

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        // Mensaje único a propósito: no decir si el correo existe o no.
        setError(
          authError.status && authError.status >= 500
            ? "No se pudo validar en este momento. Intenta de nuevo."
            : "Correo o contraseña incorrectos"
        );
        setCargando(false);
        return;
      }
      // Navegación completa: así proxy.ts recibe ya las cookies de la sesión.
      window.location.assign("/admin");
    } catch {
      setError("No se pudo validar en este momento. Intenta de nuevo.");
      setCargando(false);
    }
  }

  const input: React.CSSProperties = {
    width: "100%",
    padding: "11px 12px",
    fontSize: 15,
    fontFamily: "inherit",
    color: ADMIN.ink,
    background: "#fff",
    border: `1px solid ${ADMIN.border}`,
    borderRadius: 8,
    outline: "none",
  };
  const label: React.CSSProperties = {
    display: "block",
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 6,
    color: ADMIN.ink,
  };

  return (
    <main
      style={{
        minHeight: "100svh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 16px",
      }}
    >
      <AdminBodyStyle />
      <style>{`.adm-input:focus{border-color:${ADMIN.accent}!important;box-shadow:0 0 0 3px rgba(31,58,46,0.15);}`}</style>

      <div style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.01em" }}>
            {NEGOCIO}
          </div>
          <div style={{ fontSize: 14, color: ADMIN.muted, marginTop: 4 }}>
            Panel de administración
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          noValidate
          style={{
            background: ADMIN.card,
            border: `1px solid ${ADMIN.border}`,
            borderRadius: 12,
            padding: 24,
            boxShadow: "0 1px 3px rgba(16,24,40,0.06)",
          }}
        >
          <div style={{ marginBottom: 16 }}>
            <label htmlFor="adm-email" style={label}>
              Correo
            </label>
            <input
              id="adm-email"
              className="adm-input"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={cargando}
              style={input}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label htmlFor="adm-password" style={label}>
              Contraseña
            </label>
            <input
              id="adm-password"
              className="adm-input"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={cargando}
              style={input}
            />
          </div>

          {error && (
            <div
              role="alert"
              style={{
                fontSize: 14,
                color: ADMIN.error,
                background: ADMIN.errorBg,
                border: `1px solid #fecdca`,
                borderRadius: 8,
                padding: "10px 12px",
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={cargando || !email.trim() || !password}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "12px 16px",
              fontSize: 15,
              fontWeight: 600,
              fontFamily: "inherit",
              color: "#fff",
              background: ADMIN.accent,
              border: "none",
              borderRadius: 8,
              cursor: cargando ? "wait" : "pointer",
              opacity: cargando || !email.trim() || !password ? 0.7 : 1,
            }}
          >
            {cargando ? (
              <>
                <Loader2 size={18} style={{ animation: "adm-spin 0.8s linear infinite" }} />
                Validando...
              </>
            ) : (
              <>
                <Lock size={16} />
                Ingresar
              </>
            )}
          </button>
          <style>{`@keyframes adm-spin{to{transform:rotate(360deg)}}`}</style>
        </form>
      </div>
    </main>
  );
}

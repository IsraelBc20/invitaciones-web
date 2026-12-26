"use client";

// Diálogo de confirmación de las acciones del panel. Para "Eliminar
// definitivamente" pide dos pasos: primero confirmar y después escribir el slug
// de la invitación para habilitar el botón final.

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { ADMIN } from "./AdminShell";
import { ACCION_UI, restauracion, type Accion } from "./accionesInvitacion";
import type { FilaInvitacion } from "./TablaInvitaciones";

interface Props {
  accion: Accion;
  fila: FilaInvitacion;
  ejecutando: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

function descripcion(accion: Accion, fila: FilaInvitacion): string {
  switch (accion) {
    case "archivar":
      return "Pasará a \"expirada\" antes de tiempo: los invitados verán que la invitación ya no está disponible. Puedes reactivarla después.";
    case "reactivar":
      return fila.expiraIso !== null && new Date(fila.expiraIso).getTime() < Date.now()
        ? "Volverá a \"activa\". Ojo: su fecha de expiración ya pasó, así que la expiración automática la volverá a marcar como expirada en su próxima corrida (hasta que se pueda editar la fecha en la etapa siguiente)."
        : "Volverá a \"activa\" y los invitados podrán verla otra vez.";
    case "borrar":
      return "Pasará a \"borrada\": el público deja de verla, pero la fila sigue en la base de datos y puedes restaurarla.";
    case "restaurar":
      return restauracion(fila.expiraIso).destino === "activa"
        ? "Volverá a \"activa\" (su fecha de expiración todavía no llegó)."
        : "Volverá a \"expirada\", porque su fecha de expiración ya pasó: el público verá que ya no está disponible. Tendrá otros 30 días antes del borrado automático. Si quieres que se vea, luego usa \"Reactivar\".";
    case "eliminar":
      return "Se borrará la fila de la base de datos para siempre. Esto NO se puede deshacer.";
  }
}

export default function DialogoConfirmar({ accion, fila, ejecutando, onConfirmar, onCancelar }: Props) {
  const ui = ACCION_UI[accion];
  const doble = accion === "eliminar";
  const [paso, setPaso] = useState<1 | 2>(1);
  const [texto, setTexto] = useState("");
  const cancelarRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (paso === 2) inputRef.current?.focus();
    else cancelarRef.current?.focus();
  }, [paso]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !ejecutando) onCancelar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ejecutando, onCancelar]);

  const enPasoFinal = !doble || paso === 2;
  const puedeConfirmar = !ejecutando && (!doble || paso === 1 || texto.trim() === fila.slug);

  const confirmar = () => {
    if (!puedeConfirmar) return;
    if (doble && paso === 1) {
      setPaso(2);
      return;
    }
    onConfirmar();
  };

  const colorBoton = ui.peligro ? ADMIN.error : ADMIN.accent;

  return (
    <div
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !ejecutando) onCancelar();
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(16,24,40,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        zIndex: 100,
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dlg-titulo"
        aria-describedby="dlg-desc"
        style={{
          width: "100%",
          maxWidth: 440,
          background: "#fff",
          borderRadius: 12,
          padding: 20,
          boxShadow: "0 20px 40px rgba(16,24,40,0.2)",
          position: "relative",
        }}
      >
        <button
          type="button"
          aria-label="Cerrar"
          onClick={onCancelar}
          disabled={ejecutando}
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: ADMIN.muted,
            padding: 4,
          }}
        >
          <X size={18} />
        </button>

        <h2
          id="dlg-titulo"
          style={{
            margin: "0 28px 4px 0",
            fontSize: 18,
            fontWeight: 700,
            fontFamily: "inherit",
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: ui.peligro ? ADMIN.error : ADMIN.ink,
          }}
        >
          {ui.peligro && <AlertTriangle size={20} />}
          {doble && paso === 2 ? "Última confirmación" : `¿${ui.label}?`}
        </h2>

        <div
          style={{
            margin: "10px 0 12px",
            padding: "10px 12px",
            background: "#f9fafb",
            border: `1px solid ${ADMIN.border}`,
            borderRadius: 8,
            fontSize: 14,
          }}
        >
          <div style={{ fontWeight: 600 }}>{fila.titulo}</div>
          <div style={{ color: ADMIN.muted, fontSize: 13 }}>
            {fila.disenoNombre} · <span style={{ fontFamily: "ui-monospace, Consolas, monospace" }}>{fila.slug}</span>
          </div>
        </div>

        <p id="dlg-desc" style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: ADMIN.ink, fontFamily: "inherit" }}>
          {doble && paso === 2 ? (
            <>
              Para eliminar <strong>definitivamente</strong> esta invitación, escribe su slug{" "}
              <strong style={{ fontFamily: "ui-monospace, Consolas, monospace" }}>{fila.slug}</strong>. No hay forma de
              recuperarla después.
            </>
          ) : (
            descripcion(accion, fila)
          )}
        </p>

        {doble && paso === 2 && (
          <input
            ref={inputRef}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") confirmar();
            }}
            disabled={ejecutando}
            aria-label="Escribe el slug para confirmar"
            autoComplete="off"
            spellCheck={false}
            style={{
              width: "100%",
              marginTop: 12,
              padding: "10px 12px",
              fontSize: 14,
              fontFamily: "ui-monospace, Consolas, monospace",
              border: `1px solid ${ADMIN.border}`,
              borderRadius: 8,
              outline: "none",
              boxSizing: "border-box",
            }}
          />
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18, flexWrap: "wrap" }}>
          <button
            ref={cancelarRef}
            type="button"
            onClick={onCancelar}
            disabled={ejecutando}
            style={{
              padding: "9px 16px",
              fontSize: 14,
              fontWeight: 600,
              fontFamily: "inherit",
              background: "#fff",
              color: ADMIN.ink,
              border: `1px solid ${ADMIN.border}`,
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmar}
            disabled={!puedeConfirmar}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "9px 16px",
              fontSize: 14,
              fontWeight: 600,
              fontFamily: "inherit",
              background: colorBoton,
              color: "#fff",
              border: `1px solid ${colorBoton}`,
              borderRadius: 8,
              cursor: puedeConfirmar ? "pointer" : "not-allowed",
              opacity: puedeConfirmar ? 1 : 0.55,
            }}
          >
            {ejecutando && <Loader2 size={16} style={{ animation: "adm-spin 0.8s linear infinite" }} />}
            {ejecutando
              ? "Procesando..."
              : doble && paso === 1
                ? "Continuar"
                : enPasoFinal && doble
                  ? "Eliminar para siempre"
                  : `Sí, ${ui.label.toLowerCase()}`}
          </button>
        </div>
        <style>{`@keyframes adm-spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    </div>
  );
}

"use client";

// Modal de edición de una invitación (etapa 3B). Al abrirse vuelve a leer la
// fila completa de Supabase (datos frescos + updated_at para la protección de
// cambios simultáneos). Si guardar falla, el formulario queda abierto con lo
// que el usuario escribió.

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { designs } from "@/lib/designs";
import { ADMIN } from "./AdminShell";
import {
  DISENOS_VALIDOS,
  cargarInvitacion,
  guardarInvitacion,
  validar,
  type CampoForm,
  type ErroresForm,
  type FormInvitacion,
} from "./edicionInvitacion";
import {
  rutaDe,
  type FilaInvitacion,
  type InvitacionListaRow,
} from "./filaInvitacion";

interface Props {
  fila: FilaInvitacion;
  onCerrar: () => void;
  onGuardado: (row: InvitacionListaRow) => void;
}

const nombreDiseño = (id: string) =>
  designs.find((d) => d.id === id)?.nombre ?? id;

const CSS = `
.ed-campo{display:flex;flex-direction:column;gap:4px;min-width:0}
.ed-label{font-size:13px;font-weight:600;color:${ADMIN.ink}}
.ed-opc{font-weight:400;color:${ADMIN.muted}}
.ed-input{font:inherit;font-size:14px;color:${ADMIN.ink};background:#fff;border:1px solid ${ADMIN.border};border-radius:8px;padding:9px 11px;width:100%;box-sizing:border-box;outline:none}
.ed-input:focus{border-color:${ADMIN.accent};box-shadow:0 0 0 3px rgba(31,58,46,0.15)}
.ed-input[aria-invalid="true"]{border-color:${ADMIN.error}}
.ed-ayuda{font-size:12px;color:${ADMIN.muted};line-height:1.4}
.ed-error{font-size:12px;color:${ADMIN.error};line-height:1.4}
.ed-grupo{border:1px solid ${ADMIN.border};border-radius:10px;padding:14px;margin:0 0 14px}
.ed-grupo legend{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:${ADMIN.muted};padding:0 6px}
.ed-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.ed-full{grid-column:1/-1}
@media (max-width:600px){.ed-grid{grid-template-columns:1fr}}
`;

export default function FormularioEditar({
  fila,
  onCerrar,
  onGuardado,
}: Props) {
  const [carga, setCarga] = useState<"cargando" | "lista" | string>("cargando");
  const [form, setForm] = useState<FormInvitacion | null>(null);
  const [original, setOriginal] = useState<FormInvitacion | null>(null);
  const [updatedAt, setUpdatedAt] = useState("");
  const [errores, setErrores] = useState<ErroresForm>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardando, setGuardando] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let vivo = true;
    cargarInvitacion(fila.id).then((r) => {
      if (!vivo) return;
      if (!r.ok) {
        if (r.sesionVencida) {
          window.location.assign("/admin/login");
          return;
        }
        setCarga(r.error);
        return;
      }
      setForm(r.form);
      setOriginal(r.form);
      setUpdatedAt(r.updatedAt);
      setCarga("lista");
    });
    return () => {
      vivo = false;
    };
  }, [fila.id]);

  const cambiado = useMemo(
    () =>
      !!form && !!original && JSON.stringify(form) !== JSON.stringify(original),
    [form, original],
  );

  // Escape cierra solo si no hay cambios sin guardar (para no perderlos sin querer).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !guardando && !cambiado) onCerrar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [guardando, cambiado, onCerrar]);

  // Bloquea el scroll de la página detrás del modal.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const set =
    (campo: CampoForm) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      const valor = e.target.value;
      setForm((f) => (f ? { ...f, [campo]: valor } : f));
      if (errores[campo]) setErrores((er) => ({ ...er, [campo]: undefined }));
    };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || guardando) return;
    setErrorGeneral("");
    const er = validar(form);
    setErrores(er);
    if (Object.keys(er).length > 0) {
      setErrorGeneral("Revisa los campos marcados en rojo.");
      requestAnimationFrame(() =>
        errorRef.current?.scrollIntoView({ block: "nearest" }),
      );
      return;
    }
    setGuardando(true);
    const r = await guardarInvitacion(fila.id, updatedAt, form);
    setGuardando(false);
    if (!r.ok) {
      if (r.sesionVencida) {
        window.location.assign("/admin/login");
        return;
      }
      if (r.campo) setErrores({ [r.campo]: r.error });
      setErrorGeneral(r.error);
      requestAnimationFrame(() =>
        errorRef.current?.scrollIntoView({ block: "nearest" }),
      );
      return;
    }
    onGuardado(r.fila);
  };

  const campo = (
    nombre: CampoForm,
    label: string,
    opts: {
      opcional?: boolean;
      ayuda?: React.ReactNode;
      tipo?: string;
      full?: boolean;
      placeholder?: string;
      inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
      mono?: boolean;
    } = {},
  ) => {
    if (!form) return null;
    const id = `ed-${nombre}`;
    return (
      <div className={`ed-campo${opts.full ? " ed-full" : ""}`}>
        <label htmlFor={id} className="ed-label">
          {label} {opts.opcional && <span className="ed-opc">(opcional)</span>}
        </label>
        <input
          id={id}
          className="ed-input"
          type={opts.tipo ?? "text"}
          value={form[nombre]}
          onChange={set(nombre)}
          disabled={guardando}
          placeholder={opts.placeholder}
          inputMode={opts.inputMode}
          aria-invalid={!!errores[nombre]}
          aria-describedby={errores[nombre] ? `${id}-err` : undefined}
          style={
            opts.mono
              ? { fontFamily: "ui-monospace, Consolas, monospace" }
              : undefined
          }
        />
        {errores[nombre] ? (
          <span id={`${id}-err`} className="ed-error">
            {errores[nombre]}
          </span>
        ) : (
          opts.ayuda && <span className="ed-ayuda">{opts.ayuda}</span>
        )}
      </div>
    );
  };

  const enlaceCambia =
    !!form &&
    !!original &&
    (form.slug.trim() !== original.slug || form.diseno !== original.diseno);

  return (
    <div
      role="presentation"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(16,24,40,0.5)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "24px 16px",
        overflowY: "auto",
        zIndex: 100,
      }}
    >
      <style>{CSS}</style>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ed-titulo"
        style={{
          width: "100%",
          maxWidth: 720,
          background: "#fff",
          borderRadius: 12,
          boxShadow: "0 20px 40px rgba(16,24,40,0.2)",
          margin: "auto 0",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            padding: "16px 20px",
            borderBottom: `1px solid ${ADMIN.border}`,
          }}
        >
          <div>
            <h2
              id="ed-titulo"
              style={{
                margin: 0,
                fontSize: 18,
                fontWeight: 700,
                fontFamily: "inherit",
              }}
            >
              Editar invitación
            </h2>
            <div style={{ fontSize: 13, color: ADMIN.muted, marginTop: 2 }}>
              {fila.titulo} · {fila.disenoNombre}
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar sin guardar"
            onClick={onCerrar}
            disabled={guardando}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: ADMIN.muted,
              padding: 4,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {carga === "cargando" && (
          <div
            role="status"
            style={{ padding: 32, textAlign: "center", color: ADMIN.muted }}
          >
            Cargando datos...
          </div>
        )}

        {carga !== "cargando" && carga !== "lista" && (
          <div style={{ padding: 20 }}>
            <div
              role="alert"
              style={{
                color: ADMIN.error,
                background: ADMIN.errorBg,
                border: "1px solid #fecdca",
                borderRadius: 8,
                padding: 12,
                fontSize: 14,
              }}
            >
              {carga}
            </div>
            <div style={{ textAlign: "right", marginTop: 16 }}>
              <button type="button" onClick={onCerrar} style={botonSecundario}>
                Cerrar
              </button>
            </div>
          </div>
        )}

        {carga === "lista" && form && (
          <form onSubmit={guardar} noValidate>
            <div style={{ padding: "16px 20px 4px" }}>
              <fieldset className="ed-grupo">
                <legend>Identificación</legend>
                <div className="ed-grid">
                  {campo("slug", "Slug", {
                    mono: true,
                    placeholder: "ana-y-luis",
                  })}
                  <div className="ed-campo">
                    <label htmlFor="ed-diseno" className="ed-label">
                      Diseño
                    </label>
                    <select
                      id="ed-diseno"
                      className="ed-input"
                      value={form.diseno}
                      onChange={set("diseno")}
                      disabled={guardando}
                      aria-invalid={!!errores.diseno}
                    >
                      {!(DISENOS_VALIDOS as readonly string[]).includes(
                        form.diseno,
                      ) && (
                        <option value={form.diseno}>
                          {form.diseno} (no válido)
                        </option>
                      )}
                      {DISENOS_VALIDOS.map((d) => (
                        <option key={d} value={d}>
                          {nombreDiseño(d)} ({d})
                        </option>
                      ))}
                    </select>
                    {errores.diseno && (
                      <span className="ed-error">{errores.diseno}</span>
                    )}
                  </div>
                  <div
                    className="ed-full"
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "flex-start",
                      fontSize: 13,
                      lineHeight: 1.45,
                      padding: "10px 12px",
                      borderRadius: 8,
                      background: enlaceCambia ? "#fffaeb" : "#f9fafb",
                      border: `1px solid ${enlaceCambia ? "#fedf89" : ADMIN.border}`,
                      color: enlaceCambia ? "#93370d" : ADMIN.muted,
                    }}
                  >
                    <AlertTriangle
                      size={16}
                      style={{ flexShrink: 0, marginTop: 1 }}
                    />
                    <span>
                      El slug y el diseño forman el enlace:{" "}
                      <strong
                        style={{
                          fontFamily: "ui-monospace, Consolas, monospace",
                          wordBreak: "break-all",
                        }}
                      >
                        {rutaDe(form.diseno, form.slug.trim() || "…")}
                      </strong>
                      {enlaceCambia
                        ? ". Cambiaste el enlace: el anterior dejará de funcionar para quien ya lo tenga."
                        : ". Si los cambias, el enlace cambia."}
                    </span>
                  </div>
                </div>
              </fieldset>

              <fieldset className="ed-grupo">
                <legend>Personas</legend>
                <div className="ed-grid">
                  {campo("nombre_1", "Nombre 1", { opcional: true })}
                  {campo("nombre_2", "Nombre 2", {
                    opcional: true,
                    ayuda: "Vacío en cumpleaños y eventos de una persona.",
                  })}
                  {campo("titulo", "Título", {
                    opcional: true,
                    full: true,
                    ayuda:
                      'Cómo se muestra la invitación (ej. "Israel & Marisol"). Si queda vacío se usan los nombres.',
                  })}
                </div>
              </fieldset>

              <fieldset className="ed-grupo">
                <legend>Fechas del evento</legend>
                <div className="ed-grid">
                  {campo("fecha_evento", "Fecha y hora del evento", {
                    tipo: "datetime-local",
                    full: true,
                    ayuda: "En hora de Perú (Lima).",
                  })}
                  {campo("fecha_texto", "Fecha como se muestra", {
                    opcional: true,
                    placeholder: "12 de septiembre de 2026",
                  })}
                  {campo("hora_texto", "Hora como se muestra", {
                    opcional: true,
                    placeholder: "4:00 p.m.",
                  })}
                </div>
              </fieldset>

              <fieldset className="ed-grupo">
                <legend>Expiración</legend>
                <div className="ed-grid">
                  {campo("fecha_expiracion", "Fecha y hora de expiración", {
                    tipo: "datetime-local",
                    opcional: true,
                    full: true,
                    ayuda:
                      'En hora de Perú. Es cuando la invitación pasa a "expirada" automáticamente. Si la dejas vacía, se calcula sola como la fecha del evento + 3 días.',
                  })}
                </div>
              </fieldset>

              <fieldset className="ed-grupo">
                <legend>Lugar</legend>
                <div className="ed-grid">
                  {campo("lugar_nombre", "Nombre del lugar", {
                    opcional: true,
                  })}
                  {campo("lugar_direccion", "Dirección", { opcional: true })}
                  {campo("lugar_lat", "Latitud", {
                    opcional: true,
                    inputMode: "decimal",
                    placeholder: "-11.489522",
                    mono: true,
                  })}
                  {campo("lugar_lng", "Longitud", {
                    opcional: true,
                    inputMode: "decimal",
                    placeholder: "-77.206264",
                    mono: true,
                  })}
                </div>
              </fieldset>

              <fieldset className="ed-grupo">
                <legend>Contacto y RSVP</legend>
                <div className="ed-grid">
                  {campo("whatsapp", "WhatsApp", {
                    opcional: true,
                    inputMode: "numeric",
                    placeholder: "51993092110",
                    mono: true,
                    ayuda:
                      "Solo dígitos con código de país (ej. 51993092110). Los espacios y el + se quitan solos.",
                  })}
                  {campo("rsvp_fecha_limite", "Confirmar antes de", {
                    opcional: true,
                    placeholder: "1 de septiembre",
                  })}
                  <div className="ed-campo ed-full">
                    <label htmlFor="ed-mensaje_whatsapp" className="ed-label">
                      Mensaje de WhatsApp{" "}
                      <span className="ed-opc">(opcional)</span>
                    </label>
                    <textarea
                      id="ed-mensaje_whatsapp"
                      className="ed-input"
                      rows={5}
                      value={form.mensaje_whatsapp}
                      onChange={set("mensaje_whatsapp")}
                      disabled={guardando}
                      style={{ resize: "vertical", lineHeight: 1.45 }}
                    />
                    <span className="ed-ayuda">
                      Se guarda tal cual, con saltos de línea y emojis.
                    </span>
                  </div>
                </div>
              </fieldset>
            </div>

            <div
              style={{
                position: "sticky",
                bottom: 0,
                background: "#fff",
                borderTop: `1px solid ${ADMIN.border}`,
                borderRadius: "0 0 12px 12px",
                padding: "12px 20px",
              }}
            >
              {errorGeneral && (
                <div
                  ref={errorRef}
                  role="alert"
                  style={{
                    color: ADMIN.error,
                    background: ADMIN.errorBg,
                    border: "1px solid #fecdca",
                    borderRadius: 8,
                    padding: "10px 12px",
                    fontSize: 14,
                    marginBottom: 10,
                    lineHeight: 1.4,
                  }}
                >
                  {errorGeneral}
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={onCerrar}
                  disabled={guardando}
                  style={botonSecundario}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando || !cambiado}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "9px 16px",
                    fontSize: 14,
                    fontWeight: 600,
                    fontFamily: "inherit",
                    background: ADMIN.accent,
                    color: "#fff",
                    border: `1px solid ${ADMIN.accent}`,
                    borderRadius: 8,
                    cursor: guardando
                      ? "wait"
                      : !cambiado
                        ? "not-allowed"
                        : "pointer",
                    opacity: guardando || !cambiado ? 0.6 : 1,
                  }}
                >
                  {guardando && (
                    <Loader2
                      size={16}
                      style={{ animation: "adm-spin 0.8s linear infinite" }}
                    />
                  )}
                  {guardando ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
              <style>{`@keyframes adm-spin{to{transform:rotate(360deg)}}`}</style>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

const botonSecundario: React.CSSProperties = {
  padding: "9px 16px",
  fontSize: 14,
  fontWeight: 600,
  fontFamily: "inherit",
  background: "#fff",
  color: ADMIN.ink,
  border: `1px solid ${ADMIN.border}`,
  borderRadius: 8,
  cursor: "pointer",
};

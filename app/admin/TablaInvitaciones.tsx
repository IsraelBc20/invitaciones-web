"use client";

// Tabla de invitaciones del panel. Recibe las filas ya formateadas desde
// ListaInvitaciones (servidor), filtra por estado y ejecuta las acciones de un
// clic (etapa 3A: archivar, reactivar, borrar, restaurar, eliminar) con
// confirmación previa, y abre el formulario de edición (etapa 3B). Tras cada acción actualiza la fila en el estado local,
// con el estado que devolvió Supabase, sin recargar la página.
// Escritorio: tabla. Móvil (< 760px): tarjetas apiladas.

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Info, XCircle } from "lucide-react";
import { ADMIN } from "./AdminShell";
import {
  ACCION_UI,
  accionesPara,
  ejecutarAccion,
  type Accion,
} from "./accionesInvitacion";
import DialogoConfirmar from "./DialogoConfirmar";
import { AVISO_REVALIDACION, revalidarRutas } from "./revalidar";
import FormularioEditar from "./FormularioEditar";
import {
  aFila,
  type EstadoInvitacion,
  type FilaInvitacion,
  type InvitacionListaRow,
} from "./filaInvitacion";

export type { EstadoInvitacion, FilaInvitacion } from "./filaInvitacion";

type Filtro = "todas" | EstadoInvitacion;

const FILTROS: { id: Filtro; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "activa", label: "Activas" },
  { id: "expirada", label: "Expiradas" },
  { id: "borrada", label: "Borradas" },
];

const ESTADO_UI: Record<
  EstadoInvitacion,
  { label: string; color: string; bg: string; border: string }
> = {
  activa: {
    label: "Activa",
    color: "#067647",
    bg: "#ecfdf3",
    border: "#abefc6",
  },
  expirada: {
    label: "Expirada",
    color: "#b54708",
    bg: "#fffaeb",
    border: "#fedf89",
  },
  borrada: {
    label: "Borrada",
    color: "#475467",
    bg: "#f2f4f7",
    border: "#d0d5dd",
  },
};

const CSS = `
.inv-filtros{display:flex;flex-wrap:wrap;gap:8px}
.inv-filtro{font:inherit;font-size:14px;font-weight:600;padding:7px 14px;border-radius:999px;border:1px solid ${ADMIN.border};background:#fff;color:${ADMIN.ink};cursor:pointer}
.inv-filtro:hover{border-color:#9aa4b2}
.inv-filtro[aria-pressed="true"]{background:${ADMIN.accent};border-color:${ADMIN.accent};color:#fff}
.inv-filtro-n{font-weight:500;opacity:.75;margin-left:6px}
.inv-tabla-wrap{background:#fff;border:1px solid ${ADMIN.border};border-radius:12px;overflow-x:auto}
.inv-tabla{width:100%;border-collapse:collapse;font-size:14px}
.inv-tabla th{text-align:left;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:${ADMIN.muted};background:#f9fafb;padding:10px 14px;border-bottom:1px solid ${ADMIN.border};white-space:nowrap}
.inv-tabla td{padding:12px 14px;border-bottom:1px solid #eef0f3;vertical-align:top}
.inv-tabla tr:last-child td{border-bottom:none}
.inv-tabla tbody tr:hover td{background:#fafbfc}
.inv-nowrap{white-space:nowrap}
.inv-tarjetas{display:none}
.inv-link{color:#1d4ed8;text-decoration:none;display:inline-flex;align-items:center;gap:4px;word-break:break-all}
.inv-link:hover{text-decoration:underline}
.inv-acciones{display:flex;flex-wrap:wrap;gap:6px}
.inv-accion{font:inherit;font-size:13px;font-weight:600;padding:5px 10px;border-radius:6px;border:1px solid ${ADMIN.border};background:#fff;color:${ADMIN.ink};cursor:pointer;white-space:nowrap}
.inv-accion:hover:not(:disabled){border-color:#9aa4b2;background:#f9fafb}
.inv-accion.peligro{color:${ADMIN.error};border-color:#fda29b}
.inv-accion.peligro:hover:not(:disabled){background:${ADMIN.errorBg}}
.inv-accion:disabled{opacity:.5;cursor:wait}
@media (max-width:759px){
  .inv-tabla-wrap{display:none}
  .inv-tarjetas{display:flex;flex-direction:column;gap:10px}
}
`;

function Estado({ estado }: { estado: EstadoInvitacion }) {
  const ui = ESTADO_UI[estado] ?? ESTADO_UI.borrada;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 12,
        fontWeight: 600,
        color: ui.color,
        background: ui.bg,
        border: `1px solid ${ui.border}`,
        borderRadius: 999,
        padding: "2px 10px",
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: ui.color,
        }}
      />
      {ui.label}
    </span>
  );
}

function Enlace({ fila }: { fila: FilaInvitacion }) {
  if (!fila.tienePagina) {
    return (
      <span style={{ color: ADMIN.muted, wordBreak: "break-all" }}>
        {fila.ruta} <em style={{ fontSize: 12 }}>(sin página)</em>
      </span>
    );
  }
  return (
    <Link href={fila.ruta} target="_blank" rel="noopener" className="inv-link">
      {fila.ruta}
      <ExternalLink size={13} style={{ flexShrink: 0 }} />
    </Link>
  );
}

function Acciones({
  fila,
  ocupada,
  onAccion,
  onEditar,
}: {
  fila: FilaInvitacion;
  ocupada: boolean;
  onAccion: (accion: Accion, fila: FilaInvitacion) => void;
  onEditar: (fila: FilaInvitacion) => void;
}) {
  return (
    <div className="inv-acciones">
      <button
        type="button"
        className="inv-accion"
        disabled={ocupada}
        onClick={() => onEditar(fila)}
      >
        Editar
      </button>
      {accionesPara(fila.estado).map((a) => (
        <button
          key={a}
          type="button"
          className={`inv-accion${ACCION_UI[a].peligro ? " peligro" : ""}`}
          disabled={ocupada}
          onClick={() => onAccion(a, fila)}
        >
          {ACCION_UI[a].label}
        </button>
      ))}
    </div>
  );
}

/** ok = verde (se va solo) · info = ámbar (se va solo, más lento) · error = rojo (queda). */
type Aviso = { tipo: "ok" | "info" | "error"; texto: string } | null;

const AVISO_UI = {
  ok: { bg: "#ecfdf3", color: "#067647", border: "#abefc6" },
  info: { bg: "#fffaeb", color: "#93370d", border: "#fedf89" },
  error: { bg: ADMIN.errorBg, color: ADMIN.error, border: "#fecdca" },
} as const;

export default function TablaInvitaciones({
  filas: filasIniciales,
}: {
  filas: FilaInvitacion[];
}) {
  const [filas, setFilas] = useState(filasIniciales);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [pendiente, setPendiente] = useState<{
    accion: Accion;
    fila: FilaInvitacion;
  } | null>(null);
  const [ejecutando, setEjecutando] = useState(false);
  const [aviso, setAviso] = useState<Aviso>(null);
  const [editando, setEditando] = useState<FilaInvitacion | null>(null);

  // Los avisos de éxito e info se van solos; el de error queda hasta cerrarlo.
  useEffect(() => {
    if (!aviso || aviso.tipo === "error") return;
    const t = setTimeout(() => setAviso(null), aviso.tipo === "ok" ? 3500 : 8000);
    return () => clearTimeout(t);
  }, [aviso]);

  // Después de un cambio ya guardado en Supabase: pide regenerar la página
  // pública. No se espera antes de mostrar el éxito y nunca deshace nada; si
  // falla, solo se avisa que el cambio puede tardar en verse.
  const refrescarPublico = useCallback((rutas: string[]) => {
    void revalidarRutas(rutas).then((ok) => {
      if (!ok) setAviso({ tipo: "info", texto: AVISO_REVALIDACION });
    });
  }, []);

  const pedirAccion = useCallback((accion: Accion, fila: FilaInvitacion) => {
    setAviso(null);
    setPendiente({ accion, fila });
  }, []);

  const cancelar = useCallback(() => {
    if (!ejecutando) setPendiente(null);
  }, [ejecutando]);

  const confirmar = async () => {
    if (!pendiente) return;
    const { accion, fila } = pendiente;
    setEjecutando(true);
    const r = await ejecutarAccion(accion, fila);
    setEjecutando(false);
    setPendiente(null);

    if (!r.ok) {
      if (r.sesionVencida) {
        window.location.assign("/admin/login");
        return;
      }
      setAviso({ tipo: "error", texto: r.error });
      return;
    }

    setFilas((prev) =>
      r.estado === null
        ? prev.filter((f) => f.id !== fila.id)
        : prev.map((f) => (f.id === fila.id ? { ...f, estado: r.estado! } : f)),
    );
    setAviso({ tipo: "ok", texto: ACCION_UI[accion].hecho });
    // Archivar, reactivar, borrar, restaurar y eliminar cambian lo que la
    // página pública puede leer (una borrada o eliminada vuelve al respaldo).
    refrescarPublico([fila.ruta]);
  };

  const ocupadaId = ejecutando ? pendiente?.fila.id : undefined;

  const abrirEdicion = useCallback((fila: FilaInvitacion) => {
    setAviso(null);
    setEditando(fila);
  }, []);

  const cerrarEdicion = useCallback(() => setEditando(null), []);

  const edicionGuardada = useCallback(
    (row: InvitacionListaRow, rutaAnterior: string) => {
      const nueva = aFila(row);
      setFilas((prev) => prev.map((f) => (f.id === nueva.id ? nueva : f)));
      setEditando(null);
      setAviso({ tipo: "ok", texto: "Cambios guardados" });
      // Si cambió el slug o el diseño, también la ruta vieja (vuelve al respaldo).
      refrescarPublico([nueva.ruta, rutaAnterior]);
    },
    [refrescarPublico],
  );

  const conteo = useMemo(() => {
    const c: Record<Filtro, number> = {
      todas: filas.length,
      activa: 0,
      expirada: 0,
      borrada: 0,
    };
    filas.forEach((f) => {
      if (f.estado in c) c[f.estado] += 1;
    });
    return c;
  }, [filas]);

  const visibles = useMemo(
    () =>
      filtro === "todas" ? filas : filas.filter((f) => f.estado === filtro),
    [filas, filtro],
  );

  // Diálogo y aviso van fuera de la tabla, así siguen visibles aunque se
  // elimine la última invitación.
  const capas = (
    <>
      {pendiente && (
        <DialogoConfirmar
          key={`${pendiente.accion}-${pendiente.fila.id}`}
          accion={pendiente.accion}
          fila={pendiente.fila}
          ejecutando={ejecutando}
          onConfirmar={confirmar}
          onCancelar={cancelar}
        />
      )}
      {editando && (
        <FormularioEditar
          key={editando.id}
          fila={editando}
          onCerrar={cerrarEdicion}
          onGuardado={(row) => edicionGuardada(row, editando.ruta)}
        />
      )}
      {aviso && (
        <div
          role={aviso.tipo === "error" ? "alert" : "status"}
          style={{
            position: "fixed",
            left: "50%",
            bottom: 20,
            transform: "translateX(-50%)",
            width: "min(480px, calc(100% - 32px))",
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
            padding: "12px 14px",
            borderRadius: 10,
            fontSize: 14,
            lineHeight: 1.4,
            background: AVISO_UI[aviso.tipo].bg,
            color: AVISO_UI[aviso.tipo].color,
            border: `1px solid ${AVISO_UI[aviso.tipo].border}`,
            boxShadow: "0 8px 24px rgba(16,24,40,0.12)",
            zIndex: 90,
          }}
        >
          {aviso.tipo === "ok" ? (
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          ) : aviso.tipo === "info" ? (
            <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          ) : (
            <XCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          )}
          <span style={{ flex: 1 }}>{aviso.texto}</span>
          <button
            type="button"
            onClick={() => setAviso(null)}
            aria-label="Cerrar aviso"
            style={{
              background: "none",
              border: "none",
              color: "inherit",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
              padding: 0,
            }}
          >
            Cerrar
          </button>
        </div>
      )}
    </>
  );

  if (filas.length === 0) {
    return (
      <>
        {capas}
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
          No hay invitaciones todavía
        </div>
      </>
    );
  }

  return (
    <section>
      <style>{CSS}</style>
      {capas}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <p style={{ margin: 0, fontSize: 15, fontFamily: "inherit" }}>
          <strong>
            {conteo.todas} invitaci{conteo.todas === 1 ? "ón" : "ones"}
          </strong>
          <span style={{ color: ADMIN.muted }}>
            {" "}
            · {conteo.activa} activa{conteo.activa === 1 ? "" : "s"}
          </span>
        </p>

        <div
          className="inv-filtros"
          role="group"
          aria-label="Filtrar por estado"
        >
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              className="inv-filtro"
              aria-pressed={filtro === f.id}
              onClick={() => setFiltro(f.id)}
            >
              {f.label}
              <span className="inv-filtro-n">{conteo[f.id]}</span>
            </button>
          ))}
        </div>
      </div>

      {visibles.length === 0 ? (
        <div
          style={{
            background: ADMIN.card,
            border: `1px dashed ${ADMIN.border}`,
            borderRadius: 12,
            padding: "28px 20px",
            textAlign: "center",
            color: ADMIN.muted,
            fontSize: 15,
          }}
        >
          No hay invitaciones con este estado
        </div>
      ) : (
        <>
          {/* Escritorio */}
          <div className="inv-tabla-wrap">
            <table className="inv-tabla">
              <thead>
                <tr>
                  <th>Invitación</th>
                  <th>Diseño</th>
                  <th>Slug / enlace</th>
                  <th>Estado</th>
                  <th>Evento</th>
                  <th>Expira</th>
                  <th>Creada</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((f) => (
                  <tr key={f.id}>
                    <td style={{ fontWeight: 600 }}>{f.titulo}</td>
                    <td className="inv-nowrap">{f.disenoNombre}</td>
                    <td>
                      <div
                        style={{
                          fontFamily: "ui-monospace, Consolas, monospace",
                          fontSize: 13,
                        }}
                      >
                        {f.slug}
                      </div>
                      <div style={{ fontSize: 13, marginTop: 2 }}>
                        <Enlace fila={f} />
                      </div>
                    </td>
                    <td>
                      <Estado estado={f.estado} />
                    </td>
                    <td className="inv-nowrap">{f.fechaEvento}</td>
                    <td className="inv-nowrap">{f.fechaExpiracion}</td>
                    <td className="inv-nowrap">{f.creada}</td>
                    <td>
                      <Acciones
                        fila={f}
                        ocupada={ocupadaId === f.id}
                        onAccion={pedirAccion}
                        onEditar={abrirEdicion}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Móvil */}
          <div className="inv-tarjetas">
            {visibles.map((f) => (
              <article
                key={f.id}
                style={{
                  background: "#fff",
                  border: `1px solid ${ADMIN.border}`,
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 10,
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 16 }}>
                    {f.titulo}
                  </div>
                  <Estado estado={f.estado} />
                </div>
                <div style={{ fontSize: 13, color: ADMIN.muted, marginTop: 2 }}>
                  {f.disenoNombre} ·{" "}
                  <span
                    style={{ fontFamily: "ui-monospace, Consolas, monospace" }}
                  >
                    {f.slug}
                  </span>
                </div>
                <div style={{ fontSize: 13, marginTop: 6 }}>
                  <Enlace fila={f} />
                </div>
                <dl
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto 1fr",
                    columnGap: 12,
                    rowGap: 4,
                    margin: "10px 0 0",
                    fontSize: 13,
                  }}
                >
                  <dt style={{ color: ADMIN.muted }}>Evento</dt>
                  <dd style={{ margin: 0 }}>{f.fechaEvento}</dd>
                  <dt style={{ color: ADMIN.muted }}>Expira</dt>
                  <dd style={{ margin: 0 }}>{f.fechaExpiracion}</dd>
                  <dt style={{ color: ADMIN.muted }}>Creada</dt>
                  <dd style={{ margin: 0 }}>{f.creada}</dd>
                </dl>
                <div
                  style={{
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: "1px solid #eef0f3",
                  }}
                >
                  <Acciones
                    fila={f}
                    ocupada={ocupadaId === f.id}
                    onAccion={pedirAccion}
                    onEditar={abrirEdicion}
                  />
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

"use client";

// Tabla de invitaciones del panel (solo lectura). Recibe las filas ya
// formateadas desde ListaInvitaciones (servidor) y solo filtra por estado.
// Escritorio: tabla. Móvil (< 760px): tarjetas apiladas.

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { ADMIN } from "./AdminShell";

export type EstadoInvitacion = "activa" | "expirada" | "borrada";

export interface FilaInvitacion {
  id: string;
  titulo: string;
  diseno: string;
  disenoNombre: string;
  slug: string;
  ruta: string;
  /** false si la ruta no existe en el sitio (no está en lib/invitaciones.ts). */
  tienePagina: boolean;
  estado: EstadoInvitacion;
  fechaEvento: string;
  fechaExpiracion: string;
  creada: string;
}

type Filtro = "todas" | EstadoInvitacion;

const FILTROS: { id: Filtro; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "activa", label: "Activas" },
  { id: "expirada", label: "Expiradas" },
  { id: "borrada", label: "Borradas" },
];

const ESTADO_UI: Record<EstadoInvitacion, { label: string; color: string; bg: string; border: string }> = {
  activa: { label: "Activa", color: "#067647", bg: "#ecfdf3", border: "#abefc6" },
  expirada: { label: "Expirada", color: "#b54708", bg: "#fffaeb", border: "#fedf89" },
  borrada: { label: "Borrada", color: "#475467", bg: "#f2f4f7", border: "#d0d5dd" },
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
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: ui.color }} />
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

const proximamente = (
  <span style={{ color: "#98a2b3", fontSize: 13, fontStyle: "italic" }}>(próximamente)</span>
);

export default function TablaInvitaciones({ filas }: { filas: FilaInvitacion[] }) {
  const [filtro, setFiltro] = useState<Filtro>("todas");

  const conteo = useMemo(() => {
    const c: Record<Filtro, number> = { todas: filas.length, activa: 0, expirada: 0, borrada: 0 };
    filas.forEach((f) => {
      if (f.estado in c) c[f.estado] += 1;
    });
    return c;
  }, [filas]);

  const visibles = useMemo(
    () => (filtro === "todas" ? filas : filas.filter((f) => f.estado === filtro)),
    [filas, filtro]
  );

  if (filas.length === 0) {
    return (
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
    );
  }

  return (
    <section>
      <style>{CSS}</style>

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

        <div className="inv-filtros" role="group" aria-label="Filtrar por estado">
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
                      <div style={{ fontFamily: "ui-monospace, Consolas, monospace", fontSize: 13 }}>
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
                    <td className="inv-nowrap">{proximamente}</td>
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
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{f.titulo}</div>
                  <Estado estado={f.estado} />
                </div>
                <div style={{ fontSize: 13, color: ADMIN.muted, marginTop: 2 }}>
                  {f.disenoNombre} · <span style={{ fontFamily: "ui-monospace, Consolas, monospace" }}>{f.slug}</span>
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
                  <dt style={{ color: ADMIN.muted }}>Acciones</dt>
                  <dd style={{ margin: 0 }}>{proximamente}</dd>
                </dl>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

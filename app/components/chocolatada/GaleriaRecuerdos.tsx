"use client";

// Galería de recuerdos del diseño Chocolatada (4 dic 2026): álbum de fotos de
// chocolatadas pasadas de una familia. Cuadrícula de miniaturas con marco de
// postal sobre el verde con estrellas de la invitación, y un visor a pantalla
// completa con zoom (pellizcar, doble toque, rueda o botones +/-), deslizar
// entre fotos y descarga del archivo original.
//
// La lista de fotos la pasa cada página (fam-barrientos/recuerdos/page.tsx):
// solo se cargan esas. Las que no existen se ocultan solas.

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, Images, Minus, Plus, X } from "lucide-react";
import { getMusicAudio, precargarMusica, useMusic } from "@/app/components/shared/useMusic";
import {
  CHOCO_CSS,
  Cielo,
  crearCielo,
  DESIGN_ID,
  EstrellaDefs,
  FRAME,
  leerMusicaGuardada,
  SECTION_GREEN,
  SERIF_FONT,
  TITLE_FONT,
  useGuardarMusica,
  ViniloFlotante,
} from "./InvitationChocolatada";

// Cielo de una pantalla (alto ~2,2 veces el ancho), FIJO detrás de todo: las
// fotos pasan por encima al hacer scroll y las estrellas se quedan quietas.
// Así sirve para cualquier cantidad de fotos sin recalcular nada.
const CIELO = crearCielo(88, 2.2);

// Leve giro de cada postal, como fotos sueltas sobre la mesa (se repite).
const GIROS = [-1.6, 1.2, 0.8, -1, 1.5, -0.7];

const volverEstilo: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "9px 16px 9px 10px",
  borderRadius: 999,
  border: `1.5px solid rgba(255, 245, 234, 0.55)`,
  color: FRAME,
  fontFamily: SERIF_FONT,
  fontWeight: 700,
  fontSize: 16,
  textDecoration: "none",
  background: "rgba(10, 30, 24, 0.35)",
};

export default function GaleriaRecuerdos({
  carpeta,
  fotos,
  volverHref,
  musicSrc,
}: {
  /** Carpeta pública de las fotos, sin la barra final. */
  carpeta: string;
  /** Nombres de archivo, en el orden en que se muestran. */
  fotos: string[];
  /** Enlace de "Volver a la invitación". */
  volverHref: string;
  /**
   * La misma canción de la invitación. Con ella aparece el vinilo flotante
   * abajo a la derecha (si el archivo existe) y la canción sigue sonando al
   * llegar desde la invitación (ver useMusicaGaleria).
   */
  musicSrc?: string;
}) {
  const audioOk = useMusicaGaleria(musicSrc);
  // Fotos que no cargaron (no existen): se sacan de la cuadrícula y del visor.
  const [rotas, setRotas] = useState<string[]>([]);
  const marcarRota = useCallback((f: string) => setRotas((r) => (r.includes(f) ? r : [...r, f])), []);
  const visibles = fotos.filter((f) => !rotas.includes(f));
  const [visor, setVisor] = useState<number | null>(null);
  const grilla = useRef<HTMLUListElement>(null);

  // Un error de carga anterior a la hidratación no dispara onError: se revisa
  // al montar si alguna miniatura ya terminó sin imagen.
  useEffect(() => {
    grilla.current?.querySelectorAll<HTMLImageElement>("img[data-recuerdo]").forEach((img) => {
      if (img.complete && img.naturalWidth === 0) marcarRota(img.dataset.recuerdo!);
    });
  }, [marcarRota]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 430,
        margin: "0 auto",
        minHeight: "100svh",
        background: SECTION_GREEN,
      }}
    >
      <style>{CHOCO_CSS}</style>
      <EstrellaDefs />
      <div
        aria-hidden="true"
        style={{ position: "fixed", inset: 0, width: "100%", maxWidth: 430, margin: "0 auto", pointerEvents: "none" }}
      >
        <Cielo estrellas={CIELO} />
      </div>

      <main
        style={{
          position: "relative",
          padding: "calc(env(safe-area-inset-top, 0px) + 16px) 16px calc(env(safe-area-inset-bottom, 0px) + 40px)",
        }}
      >
        <Link href={volverHref} style={volverEstilo}>
          <ChevronLeft size={20} aria-hidden="true" />
          Volver a la invitación
        </Link>

        <h1
          style={{
            margin: "28px 0 24px",
            textAlign: "center",
            fontFamily: TITLE_FONT,
            fontWeight: "normal",
            fontSize: "clamp(38px, 11vw, 48px)",
            lineHeight: 1.1,
            color: FRAME,
          }}
        >
          Nuestros recuerdos
        </h1>

        {visibles.length === 0 ? (
          <div
            style={{
              margin: "8px auto 0",
              maxWidth: 320,
              padding: "32px 24px",
              borderRadius: 18,
              border: "1.5px dashed rgba(255, 245, 234, 0.45)",
              background: "rgba(10, 30, 24, 0.35)",
              textAlign: "center",
              color: FRAME,
            }}
          >
            <Images size={40} strokeWidth={1.5} aria-hidden="true" style={{ display: "block", margin: "0 auto", opacity: 0.85 }} />
            <p style={{ margin: "14px 0 0", fontFamily: TITLE_FONT, fontSize: 30, lineHeight: 1.2 }}>
              Pronto compartiremos nuestros recuerdos
            </p>
          </div>
        ) : (
          <ul
            ref={grilla}
            style={{
              listStyle: "none",
              margin: 0,
              padding: "4px 2px",
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "18px 14px",
            }}
          >
            {visibles.map((f, k) => (
              <li key={f}>
                <button
                  type="button"
                  onClick={() => setVisor(k)}
                  aria-label={`Ampliar recuerdo ${k + 1}`}
                  className="choco-recuerdo"
                  style={{ "--giro": `${GIROS[k % GIROS.length]}deg` } as React.CSSProperties}
                >
                  <span style={{ position: "relative", display: "block", aspectRatio: "1", overflow: "hidden", borderRadius: 3, background: "#E9DCCB" }}>
                    <Image
                      src={`${carpeta}/${f}`}
                      alt={`Recuerdo ${k + 1}`}
                      data-recuerdo={f}
                      fill
                      sizes="(max-width: 430px) 50vw, 215px"
                      draggable={false}
                      onError={() => marcarRota(f)}
                      style={{ objectFit: "cover" }}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {visibles.length > 0 && (
          <p style={{ margin: "36px 0 0", textAlign: "center" }}>
            <Link href={volverHref} style={volverEstilo}>
              <ChevronLeft size={20} aria-hidden="true" />
              Volver a la invitación
            </Link>
          </p>
        )}
      </main>

      {visor !== null && visibles.length > 0 && (
        <VisorZoom
          fotos={visibles.map((f) => `${carpeta}/${f}`)}
          inicio={Math.min(visor, visibles.length - 1)}
          onCerrar={() => setVisor(null)}
        />
      )}
      {musicSrc && audioOk && <ViniloFlotante src={musicSrc} visible />}
      <style>{GALERIA_CSS}</style>
    </div>
  );
}

/**
 * Música de la galería (4 dic 2026):
 *  - registra el grupo de música apenas se monta: si se llega desde la
 *    invitación con <Link> y la canción venía sonando, sigue sonando sin
 *    cortarse (es el mismo audio);
 *  - si la página se recargó o se abrió de cero con la canción sonando
 *    (lo guarda useGuardarMusica al salir), la retoma desde el mismo segundo;
 *    si el navegador no deja reproducir sin un toque, arranca con el primer
 *    toque, clic o tecla en cualquier parte (menos el vinilo, que hace lo suyo);
 *  - devuelve si el archivo existe (HEAD), para mostrar el vinilo.
 */
function useMusicaGaleria(src: string | undefined) {
  const { play } = useMusic(src ?? "", DESIGN_ID);
  useGuardarMusica(src ?? "");
  const [audioOk, setAudioOk] = useState(false);
  const playRef = useRef(play);
  useEffect(() => {
    playRef.current = play;
  });
  useEffect(() => {
    if (!src) return;
    let vigente = true;
    let quitarGesto = () => {};
    const segundo = leerMusicaGuardada(src);
    fetch(src, { method: "HEAD" })
      .then((r) => {
        const tipo = r.headers.get("content-type") ?? "";
        if (!vigente || !r.ok || tipo.includes("text/html")) return;
        setAudioOk(true);
        const a = getMusicAudio();
        const yaSuena = !!a && !a.paused && a.src === new URL(src, window.location.href).href;
        if (segundo === null || yaSuena) return;
        precargarMusica(src, DESIGN_ID);
        const audio = getMusicAudio();
        if (audio) audio.currentTime = segundo;
        audio?.play().catch(() => {
          // Bloqueado: el primer gesto del invitado la arranca.
          const alTocar = (e: Event) => {
            if ((e.target as Element | null)?.closest?.(".choco-player")) return;
            quitarGesto();
            playRef.current();
          };
          const tipos = ["pointerdown", "keydown"] as const;
          tipos.forEach((t) => window.addEventListener(t, alTocar, true));
          quitarGesto = () => tipos.forEach((t) => window.removeEventListener(t, alTocar, true));
        });
      })
      .catch(() => {});
    return () => {
      vigente = false;
      quitarGesto();
    };
  }, [src]);
  return audioOk;
}

const GALERIA_CSS = `
.choco-recuerdo {
  display: block;
  width: 100%;
  padding: 7px;
  border: 0;
  border-radius: 6px;
  background: ${FRAME};
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
  transform: rotate(var(--giro));
  cursor: zoom-in;
  transition: transform 0.2s ease;
}
.choco-recuerdo:hover { transform: rotate(0deg) scale(1.03); }
.choco-recuerdo:focus-visible { outline: 2px solid ${FRAME}; outline-offset: 4px; }
.choco-visor-boton {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 0;
  background: rgba(255, 245, 234, 0.16);
  color: ${FRAME};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  text-decoration: none;
  flex: none;
}
.choco-visor-boton:disabled { opacity: 0.35; cursor: default; }
.choco-visor-boton:focus-visible { outline: 2px solid ${FRAME}; outline-offset: 2px; }
@keyframes choco-visor-entrar { from { opacity: 0; } to { opacity: 1; } }
.choco-visor-foto { animation: choco-visor-entrar 0.25s ease-out; }
@media (prefers-reduced-motion: reduce) {
  .choco-recuerdo, .choco-recuerdo:hover { transform: none; transition: none; }
  .choco-visor-foto { animation: none; }
}
`;

// ─── Visor con zoom ──────────────────────────────────────────────────────────

const ZOOM_MAX = 4;
const ZOOM_DOBLE = 2.5; // a cuánto acerca el doble toque
const ZOOM_PASO = 1.6; // botones + / - y teclas
const DOBLE_TOQUE_MS = 300;

type Vista = { s: number; x: number; y: number };
type Punto = { x: number; y: number };
type Gesto =
  | { tipo: "uno"; inicio: Punto; base: Vista; movio: boolean; sobreFoto: boolean }
  | { tipo: "pinza"; d0: number; m0: Punto; base: Vista };

const distancia = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y);
const medio = (a: Punto, b: Punto) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const entre = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Visor a pantalla completa. Todo con Pointer Events (touch, mouse y lápiz) y
 * touch-action: none, así el navegador no hace su propio zoom de página:
 *   - un dedo sin zoom: deslizar a los costados pasa de foto (umbral 50px);
 *   - un dedo con zoom: mueve la foto, sin salirse de sus bordes;
 *   - dos dedos: pellizcar acerca o aleja alrededor del punto medio;
 *   - doble toque (o doble clic) sobre la foto: acerca a 2,5x en ese punto o
 *     vuelve a 1x;
 *   - rueda del mouse: zoom alrededor del puntero; botones + / -;
 *   - teclado: flechas, +, -, 0 y Escape.
 * Se cierra con la X, con Escape o tocando el fondo oscuro (fuera de la foto).
 * El zoom se escribe directo en el estilo de la foto (sin re-render de React
 * en cada movimiento). Bloquea el scroll de la página mientras está abierto y
 * devuelve el foco al cerrar. La foto es el archivo original, el mismo que
 * baja el botón de descarga.
 */
function VisorZoom({ fotos, inicio, onCerrar }: { fotos: string[]; inicio: number; onCerrar: () => void }) {
  const [i, setI] = useState(inicio);
  // Solo para la interfaz (cursor y botones); el valor exacto vive en vista.
  const [zoom, setZoom] = useState(false);
  const [alMaximo, setAlMaximo] = useState(false);
  const raizRef = useRef<HTMLDivElement>(null);
  const fotoRef = useRef<HTMLImageElement>(null);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const vista = useRef<Vista>({ s: 1, x: 0, y: 0 });
  const punteros = useRef(new Map<number, Punto>());
  const gesto = useRef<Gesto | null>(null);
  const ultimoToque = useRef<{ t: number; p: Punto } | null>(null);
  const n = fotos.length;
  const src = fotos[i];
  const nombre = src.split("/").pop() ?? "recuerdo.jpg";

  /** Escribe la vista en la foto (con o sin transición). */
  const pintar = useCallback((v: Vista, animado = false) => {
    vista.current = v;
    const img = fotoRef.current;
    if (img) {
      img.style.transition = animado ? "transform 0.25s ease" : "none";
      img.style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.s})`;
    }
    setZoom(v.s > 1.01);
    setAlMaximo(v.s >= ZOOM_MAX - 0.01);
  }, []);

  /** Lleva la vista a valores posibles: zoom 1-4 y sin mostrar fondo de más. */
  const limitar = useCallback((v: Vista): Vista => {
    const img = fotoRef.current;
    const raiz = raizRef.current;
    const s = entre(v.s, 1, ZOOM_MAX);
    if (!img || !raiz) return { s, x: 0, y: 0 };
    const mx = Math.max(0, (img.offsetWidth * s - raiz.clientWidth) / 2);
    const my = Math.max(0, (img.offsetHeight * s - raiz.clientHeight) / 2);
    return { s, x: entre(v.x, -mx, mx), y: entre(v.y, -my, my) };
  }, []);

  /** Zoom a `s` dejando quieto el punto `p` de la pantalla. */
  const zoomEn = useCallback(
    (p: Punto, s: number, base: Vista = vista.current): Vista => {
      const raiz = raizRef.current;
      if (!raiz) return base;
      const r = raiz.getBoundingClientRect();
      const cx = p.x - (r.left + r.width / 2);
      const cy = p.y - (r.top + r.height / 2);
      const sNueva = entre(s, 1, ZOOM_MAX);
      const k = sNueva / base.s;
      return limitar({ s: sNueva, x: cx - (cx - base.x) * k, y: cy - (cy - base.y) * k });
    },
    [limitar]
  );

  const centro = useCallback((): Punto => {
    const r = raizRef.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: 0, y: 0 };
  }, []);

  const ir = useCallback(
    (d: number) => {
      vista.current = { s: 1, x: 0, y: 0 };
      setZoom(false);
      setAlMaximo(false);
      setI((v) => (v + d + n) % n);
    },
    [n]
  );

  const acercar = useCallback(
    (factor: number) => pintar(zoomEn(centro(), vista.current.s * factor), true),
    [pintar, zoomEn, centro]
  );

  // Teclado.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
      else if (e.key === "ArrowLeft" && n > 1) ir(-1);
      else if (e.key === "ArrowRight" && n > 1) ir(1);
      else if (e.key === "+" || e.key === "=") acercar(ZOOM_PASO);
      else if (e.key === "-") acercar(1 / ZOOM_PASO);
      else if (e.key === "0") pintar({ s: 1, x: 0, y: 0 }, true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [n, ir, acercar, pintar, onCerrar]);

  // Rueda del mouse: listener propio porque el de React es pasivo y no deja
  // cancelar el scroll de la página.
  useEffect(() => {
    const raiz = raizRef.current;
    if (!raiz) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const s = vista.current.s * Math.exp(-e.deltaY * 0.0015);
      pintar(zoomEn({ x: e.clientX, y: e.clientY }, s));
    };
    raiz.addEventListener("wheel", onWheel, { passive: false });
    return () => raiz.removeEventListener("wheel", onWheel);
  }, [pintar, zoomEn]);

  // Bloquea el scroll del fondo y devuelve el foco al cerrar.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prev = [html.style.overflow, body.style.overflow];
    const foco = document.activeElement as HTMLElement | null;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    cerrarRef.current?.focus();
    return () => {
      [html.style.overflow, body.style.overflow] = prev;
      foco?.focus?.();
    };
  }, []);

  // Precarga la foto anterior y la siguiente, así deslizar no espera.
  useEffect(() => {
    if (n < 2) return;
    for (const d of [1, -1]) new window.Image().src = fotos[(i + d + n) % n];
  }, [i, n, fotos]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Los botones y el enlace de descarga funcionan con su clic normal.
    if ((e.target as HTMLElement).closest("button, a")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = { x: e.clientX, y: e.clientY };
    punteros.current.set(e.pointerId, p);
    const pts = [...punteros.current.values()];
    if (pts.length === 1) {
      gesto.current = { tipo: "uno", inicio: p, base: vista.current, movio: false, sobreFoto: e.target === fotoRef.current };
    } else if (pts.length === 2) {
      gesto.current = { tipo: "pinza", d0: distancia(pts[0], pts[1]) || 1, m0: medio(pts[0], pts[1]), base: vista.current };
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!punteros.current.has(e.pointerId)) return;
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesto.current;
    if (!g) return;
    const pts = [...punteros.current.values()];
    if (g.tipo === "pinza" && pts.length >= 2) {
      const m = medio(pts[0], pts[1]);
      const v = zoomEn(g.m0, g.base.s * (distancia(pts[0], pts[1]) / g.d0), g.base);
      // Además del zoom, la foto sigue al punto medio de los dedos.
      pintar(limitar({ s: v.s, x: v.x + m.x - g.m0.x, y: v.y + m.y - g.m0.y }));
    } else if (g.tipo === "uno") {
      const dx = e.clientX - g.inicio.x;
      const dy = e.clientY - g.inicio.y;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) g.movio = true;
      if (g.base.s > 1.01) pintar(limitar({ s: g.base.s, x: g.base.x + dx, y: g.base.y + dy }));
      else if (n > 1) pintar({ s: 1, x: dx, y: 0 }); // la foto sigue al dedo
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!punteros.current.has(e.pointerId)) return;
    punteros.current.delete(e.pointerId);
    const g = gesto.current;
    const quedan = [...punteros.current.values()];
    if (!g) return;
    if (g.tipo === "pinza") {
      // Si queda un dedo, sigue moviendo desde donde está, sin saltos.
      if (quedan.length === 1) {
        gesto.current = { tipo: "uno", inicio: quedan[0], base: vista.current, movio: true, sobreFoto: true };
      } else {
        gesto.current = null;
        if (vista.current.s < 1.05) pintar({ s: 1, x: 0, y: 0 }, true);
      }
      return;
    }
    gesto.current = null;
    const dx = e.clientX - g.inicio.x;
    const dy = e.clientY - g.inicio.y;
    if (g.base.s <= 1.01) {
      if (n > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        ir(dx < 0 ? 1 : -1);
        return;
      }
      if (g.movio) {
        pintar({ s: 1, x: 0, y: 0 }, true); // no llegó al umbral: vuelve
        return;
      }
    }
    if (g.movio) return;
    // Un toque. Sobre la foto puede ser la mitad de un doble toque; sobre el
    // fondo oscuro cierra el visor.
    if (!g.sobreFoto) {
      onCerrar();
      return;
    }
    const ahora = Date.now();
    const p = { x: e.clientX, y: e.clientY };
    const previo = ultimoToque.current;
    if (previo && ahora - previo.t < DOBLE_TOQUE_MS && distancia(previo.p, p) < 30) {
      ultimoToque.current = null;
      pintar(vista.current.s > 1.01 ? { s: 1, x: 0, y: 0 } : zoomEn(p, ZOOM_DOBLE), true);
    } else {
      ultimoToque.current = { t: ahora, p };
    }
  };

  const onPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    punteros.current.delete(e.pointerId);
    if (punteros.current.size === 0) {
      gesto.current = null;
      if (vista.current.s <= 1.01) pintar({ s: 1, x: 0, y: 0 }, true);
    }
  };

  const barra: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "0 14px",
    zIndex: 2,
  };

  return (
    <div
      ref={raizRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Recuerdo ${i + 1} de ${n}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(8, 16, 13, 0.96)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        touchAction: "none",
        userSelect: "none",
        cursor: zoom ? "grab" : "default",
      }}
    >
      {/* Arriba: contador, descargar y cerrar. */}
      <div style={{ ...barra, top: "calc(env(safe-area-inset-top, 0px) + 14px)" }}>
        <p aria-live="polite" style={{ margin: 0, flex: 1, color: FRAME, fontFamily: SERIF_FONT, fontSize: 16, letterSpacing: "0.08em" }}>
          {i + 1} / {n}
        </p>
        <a href={src} download={nombre} className="choco-visor-boton" aria-label="Descargar foto original" title="Descargar">
          <Download size={22} aria-hidden="true" />
        </a>
        <button ref={cerrarRef} type="button" onClick={onCerrar} className="choco-visor-boton" aria-label="Cerrar">
          <X size={24} aria-hidden="true" />
        </button>
      </div>

      {n > 1 && (
        <>
          <button
            type="button"
            onClick={() => ir(-1)}
            aria-label="Foto anterior"
            className="choco-visor-boton"
            style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", zIndex: 2 }}
          >
            <ChevronLeft size={26} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => ir(1)}
            aria-label="Foto siguiente"
            className="choco-visor-boton"
            style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", zIndex: 2 }}
          >
            <ChevronRight size={26} aria-hidden="true" />
          </button>
        </>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={fotoRef}
        key={src}
        src={src}
        alt={`Recuerdo ${i + 1} de ${n}`}
        draggable={false}
        className="choco-visor-foto"
        style={{
          display: "block",
          width: "auto",
          height: "auto",
          maxWidth: "100%",
          // Deja lugar a las barras de arriba y abajo.
          maxHeight: "calc(100svh - 150px)",
          objectFit: "contain",
          transformOrigin: "center",
          cursor: zoom ? "grab" : "zoom-in",
          willChange: "transform",
        }}
      />

      {/* Abajo: zoom con botones (sobre todo para la computadora). */}
      <div style={{ ...barra, bottom: "calc(env(safe-area-inset-bottom, 0px) + 18px)", justifyContent: "center", gap: 18 }}>
        <button type="button" onClick={() => acercar(1 / ZOOM_PASO)} disabled={!zoom} className="choco-visor-boton" aria-label="Alejar">
          <Minus size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => acercar(ZOOM_PASO)}
          disabled={alMaximo}
          className="choco-visor-boton"
          aria-label="Acercar"
        >
          <Plus size={22} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

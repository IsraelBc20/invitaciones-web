// Verificación de /chocolatada/fam-barrientos (invitación de cliente activa) y
// de su álbum /recuerdos. Sin dependencias: solo Node 18+. No toma capturas.
//
// Uso (con `npm run build` hecho):
//   node scripts/verificar-fam-barrientos.mjs [http://localhost:3000]
//       Con el servidor levantado (npm start o npm run dev): pide las 2
//       páginas y TODOS sus recursos (los de la lista de abajo, más los JS,
//       CSS, imágenes y fuentes que aparezcan en el HTML) y exige 200. Además,
//       cada página debe decir "Barrientos" y no mostrar "no disponible".
//   node scripts/verificar-fam-barrientos.mjs --rutas
//       Compara las URLs del último build con scripts/rutas-base.txt.
//   node scripts/verificar-fam-barrientos.mjs --guardar-rutas
//       Guarda las URLs del último build como nueva base.
//
// Sale con código 1 si algo falla.
//
// Lista actualizada el 14 dic 2026 (tras el merge con las imágenes nuevas de
// la familia). Si la invitación cambia de imágenes, actualizar RECURSOS.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE_RUTAS = join(RAIZ, "scripts", "rutas-base.txt");
const MANIFEST = join(RAIZ, ".next", "app-path-routes-manifest.json");

const PAGINAS = ["/chocolatada/fam-barrientos", "/chocolatada/fam-barrientos/recuerdos"];

const CLIENTE = "/chocolatada/fam-barrientos";
const DEMO = "/chocolatada-demo/photos";

// Lo que la invitación carga desde el cliente (no siempre aparece en el HTML).
const RECURSOS = [
  // De la carpeta de la familia (photosPath)
  `${CLIENTE}/intro.png`,
  `${CLIENTE}/seccion-1.png`,
  `${CLIENTE}/seccion-2.png`,
  `${CLIENTE}/seccion-3.png`,
  `${CLIENTE}/seccion-4.png`,
  `${CLIENTE}/fondo-foto.png`,
  `${CLIENTE}/foto1.png`,
  `${CLIENTE}/foto2.png`,
  `${CLIENTE}/foto3.png`,
  `${CLIENTE}/foto4.png`,
  `${CLIENTE}/foto5.png`,
  `${CLIENTE}/audio.mp3`,
  // Decoraciones del diseño (siempre del demo)
  `${DEMO}/final.png`,
  `${DEMO}/sobre-atras.png`,
  `${DEMO}/sobre-frente.png`,
  `${DEMO}/boton-perrito.png`,
  `${DEMO}/boton-pildora.png`,
];

// Las fotos del álbum se leen de la lista de recuerdos/page.tsx, así este
// script no se queda viejo si la familia agrega fotos.
function fotosDeRecuerdos() {
  const fuente = readFileSync(join(RAIZ, "app", "chocolatada", "fam-barrientos", "recuerdos", "page.tsx"), "utf8");
  const nombres = [...fuente.matchAll(/^\s*"(recuerdo\d+\.(?:jpe?g|png|webp))",/gm)].map((m) => m[1]);
  return [...new Set(nombres)].map((n) => `${CLIENTE}/recuerdos/${n}`);
}

function rutasDelBuild() {
  if (!existsSync(MANIFEST)) {
    console.error(`No existe ${MANIFEST}: corre "npm run build" primero.`);
    process.exit(1);
  }
  const m = JSON.parse(readFileSync(MANIFEST, "utf8"));
  return [...new Set(Object.values(m))].sort();
}

const args = process.argv.slice(2);

if (args.includes("--guardar-rutas")) {
  const rutas = rutasDelBuild();
  writeFileSync(BASE_RUTAS, rutas.join("\n") + "\n");
  console.log(`Guardadas ${rutas.length} rutas en scripts/rutas-base.txt`);
  process.exit(0);
}

if (args.includes("--rutas")) {
  const base = readFileSync(BASE_RUTAS, "utf8").split(/\r?\n/).filter(Boolean);
  const actual = rutasDelBuild();
  const faltan = base.filter((r) => !actual.includes(r));
  const sobran = actual.filter((r) => !base.includes(r));
  if (!faltan.length && !sobran.length) {
    console.log(`OK  rutas idénticas a la base (${actual.length})`);
    process.exit(0);
  }
  for (const r of faltan) console.log(`FALTA  ${r}`);
  for (const r of sobran) console.log(`NUEVA  ${r}`);
  process.exit(1);
}

const base = (args[0] || "http://localhost:3000").replace(/\/$/, "");
let fallos = 0;
let pedidos = 0;

async function pedir(path) {
  pedidos++;
  let status = 0;
  let res = null;
  try {
    res = await fetch(base + path);
    status = res.status;
  } catch {
    status = "sin conexión";
  }
  const ok = status === 200;
  if (!ok) fallos++;
  console.log(`${ok ? "OK " : "ERR"} ${status}  ${path}`);
  return res;
}

function error(msg) {
  fallos++;
  console.log(`ERR      ${msg}`);
}

const recursos = new Set([...RECURSOS, ...fotosDeRecuerdos()]);

for (const pagina of PAGINAS) {
  const res = await pedir(pagina);
  if (!res) continue;
  const html = await res.text();
  if (!html.includes("Barrientos")) error(`${pagina}: el HTML no contiene "Barrientos"`);
  if (html.includes("ya no está disponible")) error(`${pagina}: muestra la pantalla de "no disponible"`);

  // Recursos del HTML (scripts, CSS, imágenes, también /_next/image?url=...).
  for (const m of html.matchAll(/(?:src|href)="(\/[^"#]+)"/g)) {
    const url = m[1].replace(/&amp;/g, "&");
    if (!PAGINAS.includes(url)) recursos.add(url);
  }
}

// url(...) dentro de los CSS (fuentes de globals.css, etc.).
for (const css of [...recursos].filter((p) => p.split("?")[0].endsWith(".css"))) {
  try {
    const texto = await (await fetch(base + css)).text();
    for (const m of texto.matchAll(/url\(["']?(\/[^"')#]+)/g)) recursos.add(m[1]);
  } catch {
    // el pedido del propio CSS ya marca el fallo
  }
}

for (const p of [...recursos].sort()) await pedir(p);

console.log(fallos ? `\n${fallos} FALLO(S) de ${pedidos} pedidos` : `\nTodo OK (${pedidos} pedidos)`);
process.exit(fallos ? 1 : 0);

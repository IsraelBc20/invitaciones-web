// Verificación de /chocolatada/fam-barrientos (la invitación de cliente activa)
// y de que la lista de rutas del build no cambió durante la reorganización por
// categorías (dic 2026). Sin dependencias: solo Node 18+.
//
// Uso (con `npm run build` hecho):
//   node scripts/verificar-fam-barrientos.mjs --rutas
//       Compara las URLs del último build con scripts/rutas-base.txt.
//   node scripts/verificar-fam-barrientos.mjs --guardar-rutas
//       Guarda las URLs del último build como línea base (solo en la etapa 0).
//   node scripts/verificar-fam-barrientos.mjs [http://localhost:3000]
//       Con el servidor levantado (npm start o npm run dev): pide la página y
//       TODOS sus recursos (HTML, JS, CSS, imágenes, fuentes) y exige 200.
//
// Sale con código 1 si algo falla.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const RUTA = "/chocolatada/fam-barrientos";
const BASE_RUTAS = join(RAIZ, "scripts", "rutas-base.txt");
const MANIFEST = join(RAIZ, ".next", "app-path-routes-manifest.json");

// Lo que la invitación carga desde el cliente (no siempre aparece en el HTML).
const ASSETS_FIJOS = [
  "/chocolatada-demo/photos/fondo1.png",
  "/chocolatada-demo/photos/fondo2.png",
  "/chocolatada-demo/photos/guirnalda-superior.png",
  "/chocolatada-demo/photos/portada-cocina.png",
  "/chocolatada-demo/photos/flor-izquierda.png",
  "/chocolatada-demo/photos/flor-derecha.png",
  "/fonts/ClickerScript-Regular.ttf",
  "/fonts/Thephir-Light.otf",
  "/fonts/Awesome-Lathusca.ttf",
];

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

async function pedir(path) {
  const res = await fetch(base + path);
  const ok = res.status === 200;
  if (!ok) fallos++;
  console.log(`${ok ? "OK " : "ERR"} ${res.status}  ${path}`);
  return res;
}

const res = await pedir(RUTA);
const html = await res.text();
if (!html.includes("Barrientos")) {
  fallos++;
  console.log("ERR      el HTML no contiene \"Barrientos\"");
}
if (html.includes("ya no está disponible")) {
  fallos++;
  console.log("ERR      muestra la pantalla de \"no disponible\"");
}

// Recursos del HTML: scripts, CSS, imágenes, fuentes precargadas.
const enHtml = [...html.matchAll(/(?:src|href)="(\/[^"#?]+)/g)].map((m) => m[1]);
const recursos = new Set([...enHtml.filter((p) => p !== RUTA), ...ASSETS_FIJOS]);

// url(...) dentro de los CSS (fuentes de globals.css, etc.).
for (const css of [...recursos].filter((p) => p.endsWith(".css"))) {
  const texto = await (await fetch(base + css)).text();
  for (const m of texto.matchAll(/url\(["']?(\/[^"')?#]+)/g)) recursos.add(m[1]);
}

for (const p of [...recursos].sort()) await pedir(p);

console.log(fallos ? `\n${fallos} FALLO(S)` : `\nTodo OK (${recursos.size + 1} pedidos)`);
process.exit(fallos ? 1 : 0);

// Revalidación inmediata de las páginas públicas de una invitación (etapa 5A,
// paso 3). La llama el panel /admin después de guardar una edición o de una
// acción de un clic, para que la página regenere su HTML con los datos nuevos
// sin esperar el `revalidate` de la ruta (p. ej. 60 s en /conejito/prueba).
//
// POST { rutas: ["/conejito/prueba"] }  (o { ruta: "/conejito/prueba" })
//   200 { ok: true, revalidadas: [...] }
//   400 ruta inválida · 401 sin sesión de Supabase
//
// proxy.ts solo cubre /admin/*, no /api/*: la sesión se valida aquí.
// revalidatePath desde un Route Handler marca la ruta y la regenera en la
// próxima visita. Revalidar una ruta que no existe o que no lee Supabase es
// inofensivo.

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Rutas de invitación: /<segmento>/<segmento>..., minúsculas, números y guiones. */
const RUTA = /^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*){1,3}$/;
const MAX_RUTAS = 5;

function error(status: number, mensaje: string) {
  return Response.json({ ok: false, error: mensaje }, { status });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return error(401, "No autorizado: la sesión venció o no existe.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return error(400, "Petición inválida: se esperaba JSON.");
  }

  const b = (body ?? {}) as { ruta?: unknown; rutas?: unknown };
  const lista = Array.isArray(b.rutas) ? b.rutas : b.ruta !== undefined ? [b.ruta] : [];
  const rutas = [...new Set(lista)];

  if (rutas.length === 0) return error(400, "Falta la ruta a revalidar.");
  if (rutas.length > MAX_RUTAS) return error(400, `Como máximo ${MAX_RUTAS} rutas por llamada.`);
  const invalida = rutas.find((r) => typeof r !== "string" || r.length > 200 || !RUTA.test(r));
  if (invalida !== undefined) return error(400, `Ruta inválida: ${String(invalida)}`);

  for (const r of rutas as string[]) revalidatePath(r);
  return Response.json({ ok: true, revalidadas: rutas });
}

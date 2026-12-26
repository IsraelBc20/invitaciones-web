// Mismo borrado que /api/cleanup-expired, pero disparado desde el botón
// "Eliminar archivos vencidos" de /admin/galeria: autoriza con la sesión de
// Supabase Auth del panel (cookies) en lugar del token de cron (el token es
// secreto del servidor y el panel corre en el navegador).
//
// proxy.ts solo cubre /admin/*, no /api/*: por eso la sesión se valida aquí.

import { deleteExpiredMedia } from "@/lib/cleanup";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ deleted: 0, errors: ["No autorizado."] }, { status: 401 });
  }
  const result = await deleteExpiredMedia();
  return Response.json(result, { status: result.errors.length > 0 ? 207 : 200 });
}

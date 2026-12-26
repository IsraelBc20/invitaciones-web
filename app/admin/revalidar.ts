// Pide al servidor que regenere las páginas públicas de una invitación después
// de un cambio en el panel (POST /api/admin/revalidar).
//
// Nunca lanza ni bloquea el guardado: el cambio ya está en Supabase. Si esto
// falla, la página igual se actualiza sola con su `revalidate` (como mucho un
// minuto en las rutas que leen Supabase); el panel solo lo avisa.

const TOPE_MS = 8000;

export async function revalidarRutas(rutas: string[]): Promise<boolean> {
  const unicas = [...new Set(rutas.filter(Boolean))];
  if (unicas.length === 0) return true;
  try {
    const res = await fetch("/api/admin/revalidar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rutas: unicas }),
      signal: AbortSignal.timeout(TOPE_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export const AVISO_REVALIDACION =
  "Guardado, pero no se pudo refrescar la invitación al instante: el cambio puede tardar hasta un minuto en verse.";

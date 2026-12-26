// Conversión entre los timestamptz de Supabase (UTC) y el valor de un
// <input type="datetime-local"> en hora de Perú.
//
// No depende de la zona horaria del navegador: si el admin abre el panel desde
// otro país, igual ve y edita en hora de Lima.
//
// Perú no tiene horario de verano desde 1994: Lima es siempre UTC-5. Al
// guardar se agrega ese offset fijo (`LIMA_OFFSET`); al cargar se usa Intl con
// la zona America/Lima, que también lo resuelve bien.

export const ZONA_LIMA = "America/Lima";
const LIMA_OFFSET = "-05:00";

const partes = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA_LIMA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "2026-09-12T21:00:00+00:00" → "2026-09-12T16:00" (hora de Lima). "" si no hay fecha. */
export function utcALima(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = Object.fromEntries(partes.formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** "2026-09-12T16:00" (hora de Lima) → "2026-09-12T21:00:00.000Z". null si está vacío o es inválido. */
export function limaAUtc(local: string): string | null {
  const v = local.trim();
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null;
  const d = new Date(`${v}:00${LIMA_OFFSET}`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

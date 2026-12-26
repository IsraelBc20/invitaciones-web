// Cliente de Supabase para el navegador con sesión en cookies (@supabase/ssr).
// Lo usa el panel /admin: la sesión queda en cookies para que proxy.ts y los
// Server Components puedan leerla. Solo la anon key: la service role key
// nunca sale del servidor.
//
// Las invitaciones y la galería siguen usando `lib/supabase.ts` (sin sesión).

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

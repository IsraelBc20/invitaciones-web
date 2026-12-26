import type { Metadata } from "next";

// El panel es privado: no debe aparecer en buscadores (proxy.ts además manda
// X-Robots-Tag: noindex en todo /admin). Tampoco monta ContentProtection (a
// diferencia de app/oliva|playa|tortuga-tropical): aquí sí hace falta poder
// abrir DevTools. El acceso lo controla proxy.ts con Supabase Auth.
export const metadata: Metadata = {
  title: "Panel de administración",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}

// Proxy (en Next 16 "middleware" pasó a llamarse "proxy").
//
// Solo corre en /admin y sus subrutas (ver `matcher`): las invitaciones, el
// catálogo y las API no pasan por aquí.
//   - Refresca la sesión de Supabase Auth (cookies) en cada petición.
//   - Sin sesión válida → redirige a /admin/login (salvo que ya esté ahí).
//   - Con sesión y en /admin/login → redirige a /admin.
//   - Marca todo /admin como no indexable (X-Robots-Tag), además del
//     `robots` de app/admin/layout.tsx.

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const LOGIN = "/admin/login";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
          Object.entries(headers ?? {}).forEach(([key, value]) =>
            response.headers.set(key, value)
          );
        },
      },
    }
  );

  // getUser() valida el token contra Supabase (getSession() solo lee la cookie
  // sin verificarla). No meter código entre createServerClient y esta llamada.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const enLogin = pathname === LOGIN || pathname.startsWith(`${LOGIN}/`);

  let final = response;
  if (!user && !enLogin) {
    final = redirigir(request, LOGIN, response);
  } else if (user && enLogin) {
    final = redirigir(request, "/admin", response);
  }

  final.headers.set("X-Robots-Tag", "noindex, nofollow");
  return final;
}

// Redirige conservando las cookies que Supabase haya refrescado.
function redirigir(request: NextRequest, ruta: string, base: NextResponse) {
  const url = request.nextUrl.clone();
  url.pathname = ruta;
  url.search = "";
  const redirect = NextResponse.redirect(url);
  base.cookies.getAll().forEach((c) => redirect.cookies.set(c));
  return redirect;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};

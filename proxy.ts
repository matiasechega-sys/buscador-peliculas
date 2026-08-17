import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Chequeo *optimista*: solo mira si existe la cookie de sesión, no la
// valida contra la base de datos (eso sería lento acá, porque esto
// corre en cada request). La validación real -sesión vencida, borrada,
// etc.- pasa siempre por `getCurrentUser()` (ver lib/auth/session.ts),
// que es la barrera de seguridad de verdad. Esto es solo para evitar
// el parpadeo de una página protegida que redirige después de renderizar.
const PROTECTED_ROUTES = ["/favoritos"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtectedRoute = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isProtectedRoute && !request.cookies.get("session")?.value) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/favoritos/:path*"],
};

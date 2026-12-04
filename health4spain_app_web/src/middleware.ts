import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// 03/12/2026 (Taller): sustituye al middleware de next-intl (createMiddleware),
// que no se usaba — el sitio no tiene rutas [locale] reales (son carpetas
// literales es/en/fr/de/pt) y se ejecutaba en el 100% de las peticiones sin
// ningún efecto. Este es el mínimo necesario para que <html lang> sea
// correcto en el primer render del servidor: lee el primer segmento de la
// URL y lo pasa como cabecera a app/layout.tsx vía headers().
const LOCALES = ['es', 'en', 'fr', 'de', 'pt'];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const segment = pathname.split('/')[1] || '';
  const locale = LOCALES.includes(segment) ? segment : 'es';

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-locale', locale);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  // 04/12/2026 (Taller): lo interno nunca se indexa (regla 3 del proyecto).
  // /hub (Hub Colaboradores) no tenía ningún noindex real — ni cabecera, ni
  // meta, ni entrada en robots.ts, solo la puerta de login. /administrator
  // ya estaba en robots.ts pero tampoco llevaba cabecera, que es la señal
  // que de verdad respetan los buscadores aunque ignoren robots.txt.
  if (pathname.startsWith('/hub') || pathname.startsWith('/administrator')) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return response;
}

export const config = {
  // Todo menos ficheros estáticos, imágenes y la API.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api|images|fonts).*)'],
};

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SUPPORTED_LANGS = ['en', 'de', 'es', 'tr', 'fr'];
const DEFAULT_LANG = 'en';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static files and API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/admin') ||
    pathname.includes('.') // static files
  ) {
    return NextResponse.next();
  }

  // Check if path already starts with a valid lang prefix
  const firstSegment = pathname.split('/')[1]?.toLowerCase();
  if (SUPPORTED_LANGS.includes(firstSegment)) {
    return NextResponse.next();
  }

  // If root path, redirect based on Accept-Language header
  if (pathname === '/') {
    const acceptLang = request.headers.get('accept-language') || '';
    const browserLang = acceptLang.slice(0, 2).toLowerCase();
    const lang = SUPPORTED_LANGS.includes(browserLang) ? browserLang : DEFAULT_LANG;
    return NextResponse.redirect(new URL(`/${lang}`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

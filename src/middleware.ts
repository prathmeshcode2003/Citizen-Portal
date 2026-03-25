import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from './i18n/config';

// Create the next-intl middleware
const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always',
  localeDetection: false,
});

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // 1. Handle i18n routing first
  const response = intlMiddleware(request);

  // 2. Custom Auth Protection Logic
  const sessionId = request.cookies.get('session_id')?.value || request.cookies.get('wt_citizen_session_id')?.value;
  
  // Extract locale from path for redirects
  const locale = locales.find(l => pathname.startsWith(`/${l}/`)) || defaultLocale;
  const pathWithoutLocale = pathname.replace(new RegExp(`^/(${locales.join('|')})`), '') || '/';

  // Protect Dashboard for both modules
  const isDashboardPath = pathWithoutLocale.startsWith('/dashboard') || pathWithoutLocale.startsWith('/water-tax/citizen/dashboard');
  const isWaterTaxProtected = pathWithoutLocale.startsWith('/water-tax/citizen') && 
                                !pathWithoutLocale.endsWith('/water-tax/citizen'); // Assuming parent is login

  if ((isDashboardPath || isWaterTaxProtected) && !sessionId) {
    // Redirect to respective login if no session
    if (pathWithoutLocale.startsWith('/water-tax/citizen')) {
      return NextResponse.redirect(new URL(`/${locale}/water-tax/citizen?view=login`, request.url));
    }
    return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
  }

  return response;
}

export const config = {
  // Match all paths except API routes, Next.js internals, and static files
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};

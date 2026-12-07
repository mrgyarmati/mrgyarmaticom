import { type NextRequest, NextResponse } from 'next/server'

/**
 * Language routing. Pages live under `app/(frontend)/[locale]/…`, but Hungarian (the default)
 * is served without a prefix:
 *
 *   /blog        → rendered from /hu/blog   (rewrite, the address bar keeps /blog)
 *   /en/blog     → rendered as is
 *   /hu/blog     → redirected to /blog       (one address per page)
 *
 * This file must stay self-contained: the proxy runs separately from the app and cannot
 * share modules or state with it. Keep the locale list in step with src/i18n/config.ts.
 */
const DEFAULT_LOCALE = 'hu'
const PREFIXED_LOCALES = ['en']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Generated social cards (opengraph-image.tsx) are linked with their internal path, which
  // includes /hu. Serve them as is: crawlers fetch them straight, not through a redirect.
  if (pathname.startsWith(`/${DEFAULT_LOCALE}/`) && pathname.includes('/opengraph-image')) {
    return NextResponse.next()
  }

  if (pathname === `/${DEFAULT_LOCALE}` || pathname.startsWith(`/${DEFAULT_LOCALE}/`)) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || '/'
    return NextResponse.redirect(url, 308)
  }

  if (PREFIXED_LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) {
    return NextResponse.next()
  }

  const url = request.nextUrl.clone()
  url.pathname = `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: [
    // Everything except the admin panel, the API, Next.js internals, the preview routes,
    // the language-neutral files (robots, sitemap, ads.txt, icon) and static assets.
    // `rss.xml` is deliberately not excluded: each language has its own feed.
    '/((?!api/|admin|_next/|next/|robots\\.txt|sitemap\\.xml|ads\\.txt|icon\\.png|.*\\.(?:png|jpe?g|webp|avif|gif|svg|ico|pdf|mp4|webm|txt|woff2?)$).*)',
  ],
}

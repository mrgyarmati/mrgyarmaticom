/**
 * Languages of the public site. Hungarian is the default and lives at the root
 * (mrgyarmati.com/blog); English lives under /en (mrgyarmati.com/en/blog).
 * The same codes are Payload's content locales (see payload.config.ts).
 */
export const locales = ['hu', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'hu'

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (locales as readonly string[]).includes(value)

/** Narrow a route param; anything unknown falls back to the default language. */
export const toLocale = (value: unknown): Locale => (isLocale(value) ? value : defaultLocale)

export const localeNames: Record<Locale, string> = { hu: 'Magyar', en: 'English' }
/** For <html lang>, Intl formatting and Open Graph. */
export const htmlLang: Record<Locale, string> = { hu: 'hu', en: 'en-GB' }
export const intlLocale: Record<Locale, string> = { hu: 'hu-HU', en: 'en-GB' }
export const ogLocale: Record<Locale, string> = { hu: 'hu_HU', en: 'en_GB' }

/** Public URL path for a page in a language: `/blog` in Hungarian, `/en/blog` in English. */
export function localePath(locale: Locale, path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`
  if (locale === defaultLocale) return clean
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`
}

/**
 * Split a pathname into its language and the language-neutral rest.
 * Accepts both what the browser shows (`/blog`, `/en/blog`) and the internal form (`/hu/blog`).
 */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const match = pathname.match(/^\/([a-z]{2})(\/.*)?$/)
  if (match && isLocale(match[1])) return { locale: match[1], path: match[2] || '/' }
  return { locale: defaultLocale, path: pathname || '/' }
}

/** Only site-internal paths get a language prefix; external URLs, mailto: and anchors pass through. */
export function localizeHref(locale: Locale, href: string): string {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  // Files and non-page routes are shared between languages.
  if (/^\/(api|admin|next)\//.test(href) || /\.[a-z0-9]+$/i.test(href)) {
    return href === '/rss.xml' ? localePath(locale, href) : href
  }
  return localePath(locale, splitLocale(href).path)
}

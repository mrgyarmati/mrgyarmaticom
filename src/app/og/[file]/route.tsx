import { isLocale, locales } from '@/i18n/config'
import { getSiteSettings } from '@/lib/queries'
import { socialImage } from '@/lib/seo'
import { socialCard } from '@/lib/social-card'

/**
 * The site's default social card, one per language: /og/hu.png and /og/en.png. Pages without an
 * image of their own (home, lists, legal pages) share it; see `pageMetadata` in src/lib/seo.ts.
 * A "Default social image" set in Site settings is served instead of the generated card.
 * Outside the [locale] tree on purpose, so the URL has no language prefix to redirect.
 */
export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((locale) => ({ file: `${locale}.png` }))
}

/** The editor's own image, if it loads as a format social sites accept. */
async function loadImage(url: string | undefined) {
  if (!url) return null
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) })
    const type = res.headers.get('content-type') ?? ''
    if (!res.ok || !/^image\/(jpeg|png|webp)/.test(type)) return null
    return { type, data: await res.arrayBuffer() }
  } catch {
    return null
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const code = (await params).file.replace(/\.png$/, '')
  if (!isLocale(code)) return new Response('Not found', { status: 404 })
  const settings = await getSiteSettings(code)
  const own = await loadImage(socialImage(settings.defaultOgImage))
  if (own) return new Response(own.data, { headers: { 'content-type': own.type } })

  return socialCard({
    eyebrow: settings.authorName,
    title: settings.tagline || settings.siteName,
    wordmark: settings.siteName,
    mascot: true,
  })
}

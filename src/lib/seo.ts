import type { Metadata } from 'next'

import type { Media } from '@/payload-types'

import { defaultLocale, htmlLang, type Locale, localePath, locales, ogLocale } from '@/i18n/config'

import { populated } from './content'
import { serverUrl } from './preview'

/**
 * A page's path without the language prefix: the same in every language (`/blog`), or one per
 * language when the slug is translated (`{ hu: '/blog/jatekotletek', en: '/blog/game-ideas' }`).
 */
export type PagePath = string | Record<Locale, string>

export const pathIn = (path: PagePath, locale: Locale) =>
  typeof path === 'string' ? path : path[locale]

/** Per-language paths for a document's page, e.g. `slugPaths('/blog', slugs)`. */
export const slugPaths = (prefix: string, slugs: Record<Locale, string>): PagePath =>
  Object.fromEntries(locales.map((l) => [l, `${prefix}/${slugs[l]}`])) as Record<Locale, string>

/**
 * Canonical URL, the same page in the other language (hreflang) and the RSS link.
 * Next.js replaces `alternates` wholesale, so every page sets all three. The language switch
 * reads the hreflang links, so it lands on the translated slug.
 */
export function alternates(locale: Locale, path: PagePath): Metadata['alternates'] {
  return {
    canonical: localePath(locale, pathIn(path, locale)),
    languages: {
      ...Object.fromEntries(locales.map((l) => [htmlLang[l], localePath(l, pathIn(path, l))])),
      'x-default': localePath(defaultLocale, pathIn(path, defaultLocale)),
    },
    types: { 'application/rss+xml': localePath(locale, '/rss.xml') },
  }
}

export function absoluteUrl(path: string): string {
  return path.startsWith('http') ? path : `${serverUrl}${path.startsWith('/') ? '' : '/'}${path}`
}

/** Prefer the 1200x630 crop Payload generates for social cards. */
export function socialImage(media: number | Media | null | undefined): string | undefined {
  const doc = populated(media)
  const url = doc?.sizes?.og?.url ?? doc?.url
  return url ? absoluteUrl(url) : undefined
}

export function pageMetadata({
  locale,
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
}: {
  locale: Locale
  title: string
  description?: string | null
  /** Path without the language prefix, e.g. `/blog/some-post` (or one per language). */
  path: PagePath
  image?: string
  type?: 'website' | 'article'
  publishedTime?: string | null
}): Metadata {
  // Pages without an image of their own share the site's card (src/app/og/[file]/route.tsx).
  // Articles have a generated one (opengraph-image.tsx next to the page), which an image set
  // here would replace. Twitter and X read og:image when twitter:image is missing, so only an
  // explicit image is repeated there.
  const ogImage = image ?? (type === 'article' ? undefined : absoluteUrl(`/og/${locale}.png`))
  return {
    title,
    description: description ?? undefined,
    alternates: alternates(locale, path),
    openGraph: {
      type,
      title,
      description: description ?? undefined,
      url: localePath(locale, pathIn(path, locale)),
      locale: ogLocale[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: description ?? undefined,
      ...(image ? { images: [image] } : {}),
    },
  }
}

/** Serialise JSON-LD safely for a <script> tag (no `</script>` break-out). */
export function jsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

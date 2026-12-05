import type { Metadata } from 'next'

import type { Media } from '@/payload-types'

import { defaultLocale, htmlLang, type Locale, localePath, locales, ogLocale } from '@/i18n/config'

import { populated } from './content'
import { serverUrl } from './preview'

/**
 * Canonical URL, the same page in the other language (hreflang) and the RSS link.
 * `path` is language-neutral (`/blog/some-post`). Next.js replaces `alternates` wholesale,
 * so every page sets all three.
 */
export function alternates(locale: Locale, path: string): Metadata['alternates'] {
  return {
    canonical: localePath(locale, path),
    languages: {
      ...Object.fromEntries(locales.map((l) => [htmlLang[l], localePath(l, path)])),
      'x-default': localePath(defaultLocale, path),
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
  /** Language-neutral path, e.g. `/blog/some-post`. */
  path: string
  image?: string
  type?: 'website' | 'article'
  publishedTime?: string | null
}): Metadata {
  return {
    title,
    description: description ?? undefined,
    alternates: alternates(locale, path),
    openGraph: {
      type,
      title,
      description: description ?? undefined,
      url: localePath(locale, path),
      locale: ogLocale[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      ...(image ? { images: [{ url: image }] } : {}),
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

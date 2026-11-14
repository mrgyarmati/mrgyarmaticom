import type { Metadata } from 'next'

import type { Media } from '@/payload-types'

import { populated } from './content'
import { serverUrl } from './preview'

/** Canonical URL plus the RSS link. Next.js replaces `alternates` wholesale, so every page sets both. */
export function alternates(path: string): Metadata['alternates'] {
  return {
    canonical: path,
    types: { 'application/rss+xml': '/rss.xml' },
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
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
}: {
  title: string
  description?: string | null
  path: string
  image?: string
  type?: 'website' | 'article'
  publishedTime?: string | null
}): Metadata {
  return {
    title,
    description: description ?? undefined,
    alternates: alternates(path),
    openGraph: {
      type,
      title,
      description: description ?? undefined,
      url: path,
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

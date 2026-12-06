import type { Media, Post } from '@/payload-types'

import { intlLocale, type Locale, locales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'

import { slugify } from './slugify'

type LexicalNode = {
  type?: string
  tag?: string
  text?: string
  children?: LexicalNode[]
  fields?: Record<string, unknown>
}

type RichText = { root: { children: unknown[] } } | null | undefined

/** Plain text of a Lexical node and everything under it. */
export function nodeText(node: LexicalNode): string {
  if (typeof node.text === 'string') return node.text
  return (node.children ?? []).map(nodeText).join('')
}

/** All readable text in a rich-text document (prose, code and callouts), for the search index. */
export function plainText(content: unknown): string {
  const parts: string[] = []
  const walk = (node: LexicalNode) => {
    if (node.type === 'block') {
      for (const key of ['title', 'body', 'code', 'caption', 'label', 'description']) {
        const value = node.fields?.[key]
        if (typeof value === 'string') parts.push(value)
      }
      return
    }
    if (typeof node.text === 'string') parts.push(node.text)
    node.children?.forEach(walk)
    // Break between block-level nodes so words from adjacent paragraphs do not run together.
    if (node.children && node.type !== 'link') parts.push('\n')
  }
  const root = (content as { root?: { children?: LexicalNode[] } } | null | undefined)?.root
  root?.children?.forEach(walk)
  return parts
    .join(' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim()
}

export type TocItem = { id: string; text: string; level: 2 | 3 }

/** Stable, unique anchor ids for headings; used by both the TOC and the renderer. */
export function createHeadingIds() {
  const seen = new Map<string, number>()
  return (text: string): string => {
    const base = slugify(text) || 'section'
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    return n === 0 ? base : `${base}-${n + 1}`
  }
}

export function getToc(content: RichText): TocItem[] {
  const nextId = createHeadingIds()
  const items: TocItem[] = []
  for (const node of (content?.root.children ?? []) as LexicalNode[]) {
    if (node.type !== 'heading') continue
    const text = nodeText(node).trim()
    // Ids are generated for every heading so they stay in step with the renderer.
    const id = nextId(text)
    if (text && (node.tag === 'h2' || node.tag === 'h3')) {
      items.push({ id, text, level: node.tag === 'h2' ? 2 : 3 })
    }
  }
  return items
}

/** Minutes to read at ~220 wpm, counting prose and half-weighting code. */
export function readingTime(content: RichText): number {
  let words = 0
  const count = (s: string) => s.split(/\s+/).filter(Boolean).length
  const walk = (node: LexicalNode) => {
    if (node.type === 'block') {
      const f = node.fields ?? {}
      if (typeof f.code === 'string') words += count(f.code) / 2
      if (typeof f.body === 'string') words += count(f.body)
      return
    }
    if (typeof node.text === 'string') words += count(node.text)
    node.children?.forEach(walk)
  }
  ;((content?.root.children ?? []) as LexicalNode[]).forEach(walk)
  return Math.max(1, Math.round(words / 220))
}

const dateFormats = Object.fromEntries(
  locales.map((locale) => [
    locale,
    new Intl.DateTimeFormat(intlLocale[locale], {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Europe/London',
    }),
  ]),
) as Record<Locale, Intl.DateTimeFormat>

/** "8 Nov 2026" in English, "2026. nov. 8." in Hungarian. */
export function formatDate(locale: Locale, iso?: string | null): string {
  return iso ? dateFormats[locale].format(new Date(iso)) : ''
}

export function postMeta(locale: Locale, post: Pick<Post, 'publishedAt' | 'content'>): string {
  const dict = getDictionary(locale)
  return [formatDate(locale, post.publishedAt), dict.post.minRead(readingTime(post.content))]
    .filter(Boolean)
    .join(' — ')
}

/** Narrow a relationship that may be an id or a populated document. */
export function populated<T extends { id: number }>(
  value: number | T | null | undefined,
): T | null {
  return value && typeof value === 'object' ? value : null
}

export function mediaUrl(value: number | Media | null | undefined): string | null {
  return populated(value)?.url ?? null
}

/** "I make *small games*" -> [{text:'I make '},{text:'small games', highlight:true}] */
export function parseHighlight(input: string): { text: string; highlight: boolean }[] {
  return input
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('*') && part.endsWith('*')
        ? { text: part.slice(1, -1), highlight: true }
        : { text: part, highlight: false },
    )
}

/** Extracts the video id from the common YouTube URL shapes. */
export function youtubeId(url?: string | null): string | null {
  if (!url) return null
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/,
  )
  return match?.[1] ?? null
}

/** "3, 7-9" -> Set{3,7,8,9} */
export function parseLineRanges(input?: string | null): Set<number> {
  const lines = new Set<number>()
  for (const part of (input ?? '').split(',')) {
    const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
    if (!m) continue
    const start = Number(m[1])
    const end = Number(m[2] ?? m[1])
    for (let i = start; i <= Math.min(end, start + 500); i++) lines.add(i)
  }
  return lines
}

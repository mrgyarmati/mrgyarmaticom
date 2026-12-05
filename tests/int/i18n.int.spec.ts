import { describe, expect, it } from 'vitest'

import { localePath, localizeHref, splitLocale, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { formatDate } from '@/lib/content'

describe('language URLs', () => {
  it('serves Hungarian at the root and English under /en', () => {
    expect(localePath('hu', '/')).toBe('/')
    expect(localePath('hu', '/blog/x')).toBe('/blog/x')
    expect(localePath('en', '/')).toBe('/en')
    expect(localePath('en', '/blog/x')).toBe('/en/blog/x')
  })

  it('splits a pathname into language and neutral path', () => {
    expect(splitLocale('/')).toEqual({ locale: 'hu', path: '/' })
    expect(splitLocale('/blog/x')).toEqual({ locale: 'hu', path: '/blog/x' })
    expect(splitLocale('/en')).toEqual({ locale: 'en', path: '/' })
    expect(splitLocale('/en/blog/x')).toEqual({ locale: 'en', path: '/blog/x' })
    // the internal form the proxy rewrites to
    expect(splitLocale('/hu/blog/x')).toEqual({ locale: 'hu', path: '/blog/x' })
    // a two-letter first segment that is not a language is just a path
    expect(splitLocale('/de/blog')).toEqual({ locale: 'hu', path: '/de/blog' })
    expect(splitLocale('/enigma')).toEqual({ locale: 'hu', path: '/enigma' })
  })

  it('round-trips between the two languages', () => {
    for (const path of ['/', '/blog', '/blog/some-post', '/projects/x']) {
      expect(splitLocale(localePath('en', path))).toEqual({ locale: 'en', path })
      expect(splitLocale(localePath('hu', path))).toEqual({ locale: 'hu', path })
    }
  })

  it('prefixes only internal page links', () => {
    expect(localizeHref('en', '/blog')).toBe('/en/blog')
    expect(localizeHref('hu', '/blog')).toBe('/blog')
    expect(localizeHref('en', '/en/blog')).toBe('/en/blog') // already prefixed in the CMS
    expect(localizeHref('en', '/rss.xml')).toBe('/en/rss.xml')
    expect(localizeHref('en', 'https://github.com/x')).toBe('https://github.com/x')
    expect(localizeHref('en', 'mailto:hello@example.com')).toBe('mailto:hello@example.com')
    expect(localizeHref('en', '/api/media/file/cv.pdf')).toBe('/api/media/file/cv.pdf')
    expect(localizeHref('en', '//evil.example')).toBe('//evil.example')
  })

  it('falls back to Hungarian for unknown language codes', () => {
    expect(toLocale('en')).toBe('en')
    expect(toLocale('de')).toBe('hu')
    expect(toLocale(undefined)).toBe('hu')
    expect(toLocale(null)).toBe('hu')
  })
})

describe('translations', () => {
  it('formats dates per language', () => {
    expect(formatDate('en', '2026-11-08T09:00:00.000Z')).toBe('8 Nov 2026')
    expect(formatDate('hu', '2026-11-08T09:00:00.000Z')).toMatch(/^2026\. nov\. 8\.$/)
    expect(formatDate('hu', null)).toBe('')
  })

  it('has every text in both languages', () => {
    // TypeScript already forces identical keys; this guards against empty strings.
    const empty = (value: unknown, path: string): string[] => {
      if (typeof value === 'string') return value.trim() ? [] : [path]
      if (value && typeof value === 'object') {
        return Object.entries(value).flatMap(([key, v]) => empty(v, `${path}.${key}`))
      }
      return []
    }
    expect(empty(getDictionary('hu'), 'hu')).toEqual([])
    expect(empty(getDictionary('en'), 'en')).toEqual([])
  })

  it('pluralises', () => {
    expect(getDictionary('en').blog.posts(1)).toBe('1 post')
    expect(getDictionary('en').blog.posts(3)).toBe('3 posts')
    expect(getDictionary('hu').blog.posts(3)).toBe('3 bejegyzés')
  })
})

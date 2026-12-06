import { describe, expect, it } from 'vitest'

import { headingId } from '@/components/LegalText'
import { legalDocs, legalSlugs, privacyEmail } from '@/legal'

const docs = legalSlugs.flatMap((slug) =>
  (['hu', 'en'] as const).map((locale) => ({ slug, locale, ...legalDocs[slug][locale] })),
)

describe('legal pages', () => {
  it('has every document in both languages', () => {
    expect(docs).toHaveLength(6)
    for (const doc of docs) {
      expect(doc.title.length).toBeGreaterThan(3)
      expect(doc.body.length).toBeGreaterThan(500)
    }
  })

  it('publishes no placeholders or drafting notes', () => {
    for (const { body } of docs) {
      expect(body).not.toMatch(/\[[A-Z_]+\]/)
      expect(body).not.toMatch(/ellenőrizni kell az aktuális|should be checked|executed DPA/)
    }
    expect(privacyEmail).toMatch(/^[^\s@]+@mrgyarmati\.com$/)
  })

  it('writes the name in each language’s order', () => {
    for (const { locale, body } of docs) {
      if (locale === 'hu') expect(body).not.toContain('Peter Gyarmati')
      else expect(body).not.toContain('Gyarmati Péter')
    }
  })

  it('keeps the YouTube section the video notice links to', () => {
    const ids = (body: string) =>
      [...body.matchAll(/^#{2,3} (.+)$/gm)].map((match) => headingId(match[1]))
    expect(ids(legalDocs.cookies.hu.body)).toContain('4-youtube-videok')
    expect(ids(legalDocs.cookies.en.body)).toContain('4-youtube-videos')
  })
})

import type { Metadata } from 'next'

import { type Locale, localePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import {
  legalDocs,
  legalPath,
  legalSlugs,
  legalUpdated,
  privacyEmail,
  type LegalSlug,
} from '@/legal'
import { legalBody } from '@/legal/variants'
import { analytics } from '@/lib/analytics'
import { pageMetadata } from '@/lib/seo'

import { LegalText } from './LegalText'
import { SmartLink } from './ui'

export function legalMetadata(locale: Locale, slug: LegalSlug): Metadata {
  const doc = legalDocs[slug][locale]
  return pageMetadata({
    locale,
    title: doc.title,
    description: getDictionary(locale).legal.descriptions[slug],
    path: legalPath(slug),
  })
}

/** One legal document: the same page layout as About, with the text in the article prose style. */
export function LegalPage({ locale, slug }: { locale: Locale; slug: LegalSlug }) {
  const dict = getDictionary(locale).legal
  const doc = legalDocs[slug][locale]
  const others = legalSlugs.filter((s) => s !== slug)

  return (
    <div className="wrap py-14 md:py-20">
      <article className="max-w-[640px]">
        <p className="eyebrow">{dict.eyebrow}</p>
        <h1 className="h-display mt-4">{doc.title}</h1>
        <p className="meta mt-5">
          {dict.updated}: <time dateTime={legalUpdated}>{doc.updated}</time>
        </p>

        <LegalText
          source={legalBody(slug, locale, Boolean(analytics.gaId)).replaceAll(
            '{{email}}',
            privacyEmail,
          )}
          className="prose mt-10"
        />

        <nav aria-label={dict.eyebrow} className="mt-14 border-t border-line pt-6">
          <h2 className="label-caps">{dict.related}</h2>
          <ul className="mt-3 space-y-2.5 font-sans text-[15px]">
            {others.map((s) => (
              <li key={s}>
                <SmartLink
                  href={localePath(locale, legalPath(s))}
                  className="text-secondary transition-colors hover:text-ink"
                >
                  {legalDocs[s][locale].title}
                </SmartLink>
              </li>
            ))}
          </ul>
        </nav>
      </article>
    </div>
  )
}

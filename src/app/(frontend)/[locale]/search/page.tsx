import type { Metadata } from 'next'

import Link from 'next/link'

import { Icon } from '@/components/Icons'
import { buttonClass, Chip, PageHeader } from '@/components/ui'
import { localePath, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { searchSite, type SearchHit } from '@/lib/queries'
import { allow } from '@/lib/rate-limit'

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string | string[] }>
}

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const dict = getDictionary(toLocale((await params).locale)).search
  return {
    title: dict.metaTitle,
    description: dict.metaDescription,
    // Result pages are endless variations of the same content; keep them out of search engines.
    robots: { index: false, follow: true },
  }
}

const MAX_QUERY = 100

export default async function SearchPage({ params, searchParams }: Props) {
  const locale = toLocale((await params).locale)
  const dict = getDictionary(locale).search
  const raw = (await searchParams).q
  const query = (Array.isArray(raw) ? raw[0] : (raw ?? '')).trim().slice(0, MAX_QUERY)

  let hits: SearchHit[] = []
  let limited = false
  if (query.length >= 2) {
    if (await allow('search', 30, 60_000)) hits = await searchSite(locale, query)
    else limited = true
  }

  return (
    <>
      <PageHeader eyebrow={dict.eyebrow} title={dict.title}>
        {/* A plain GET form: works without JavaScript and gives shareable URLs. */}
        <form
          action={localePath(locale, '/search')}
          method="get"
          role="search"
          className="mt-8 flex max-w-[640px] gap-3"
        >
          <label htmlFor="search-q" className="sr-only">
            {dict.label}
          </label>
          <input
            id="search-q"
            name="q"
            type="search"
            defaultValue={query}
            maxLength={MAX_QUERY}
            placeholder={dict.placeholder}
            autoComplete="off"
            className="h-[50px] min-w-0 flex-1 rounded-xl border border-line-strong bg-card px-4 font-mono text-sm text-ink placeholder:text-muted"
          />
          <button type="submit" className={buttonClass('primary')}>
            <Icon name="search" />
            {dict.submit}
          </button>
        </form>
      </PageHeader>

      <div className="wrap pb-20 md:pb-28" aria-live="polite">
        {limited && (
          <p role="alert" className="text-secondary">
            {dict.limited}
          </p>
        )}
        {!limited && query.length === 1 && <p className="text-secondary">{dict.tooShort}</p>}
        {!limited && query.length >= 2 && (
          <>
            <p className="meta mb-6">
              {hits.length === 0 ? dict.none(query) : dict.results(hits.length, query)}
            </p>
            <ol className="max-w-[780px] divide-y divide-line border-y border-line empty:hidden">
              {hits.map((hit) => (
                <li key={hit.id} className="relative py-6">
                  <Chip tone={hit.kind === 'project' ? 'green' : 'neutral'}>
                    {hit.kind === 'project' ? dict.project : dict.post}
                  </Chip>
                  <h2 className="h-card mt-3">
                    <Link
                      href={localePath(locale, hit.path)}
                      className="after:absolute after:inset-0 hover:text-accent-text"
                    >
                      {hit.title}
                    </Link>
                  </h2>
                  {hit.excerpt && <p className="small-copy mt-1.5">{hit.excerpt}</p>}
                </li>
              ))}
            </ol>
            {hits.length === 0 && (
              <p className="text-secondary">
                {dict.hint}{' '}
                <Link href={localePath(locale, '/blog')} className="text-accent-text underline">
                  {dict.hintBlog}
                </Link>
                .
              </p>
            )}
          </>
        )}
      </div>
    </>
  )
}

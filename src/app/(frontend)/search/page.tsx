import type { Metadata } from 'next'

import Link from 'next/link'

import { Icon } from '@/components/Icons'
import { buttonClass, Chip, PageHeader } from '@/components/ui'
import { searchSite, type SearchHit } from '@/lib/queries'
import { allow } from '@/lib/rate-limit'

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search posts and projects.',
  // Result pages are endless variations of the same content; keep them out of search engines.
  robots: { index: false, follow: true },
}

type Props = { searchParams: Promise<{ q?: string | string[] }> }

const MAX_QUERY = 100

export default async function SearchPage({ searchParams }: Props) {
  const raw = (await searchParams).q
  const query = (Array.isArray(raw) ? raw[0] : (raw ?? '')).trim().slice(0, MAX_QUERY)

  let hits: SearchHit[] = []
  let limited = false
  if (query.length >= 2) {
    if (await allow('search', 30, 60_000)) hits = await searchSite(query)
    else limited = true
  }

  return (
    <>
      <PageHeader eyebrow="Search" title="Find a post or project">
        {/* A plain GET form: works without JavaScript and gives shareable URLs. */}
        <form action="/search" method="get" role="search" className="mt-8 flex max-w-[640px] gap-3">
          <label htmlFor="search-q" className="sr-only">
            Search posts and projects
          </label>
          <input
            id="search-q"
            name="q"
            type="search"
            defaultValue={query}
            maxLength={MAX_QUERY}
            placeholder="coyote time, shaders, Godot…"
            autoComplete="off"
            className="h-[50px] min-w-0 flex-1 rounded-xl border border-line-strong bg-card px-4 font-mono text-sm text-ink placeholder:text-muted"
          />
          <button type="submit" className={buttonClass('primary')}>
            <Icon name="search" />
            Search
          </button>
        </form>
      </PageHeader>

      <div className="wrap pb-20 md:pb-28" aria-live="polite">
        {limited && (
          <p role="alert" className="text-secondary">
            Too many searches in a short time. Wait a minute and try again.
          </p>
        )}
        {!limited && query.length === 1 && (
          <p className="text-secondary">Type at least two characters.</p>
        )}
        {!limited && query.length >= 2 && (
          <>
            <p className="meta mb-6">
              {hits.length === 0
                ? `No results for “${query}”`
                : `${hits.length} ${hits.length === 1 ? 'result' : 'results'} for “${query}”`}
            </p>
            <ol className="max-w-[780px] divide-y divide-line border-y border-line empty:hidden">
              {hits.map((hit) => (
                <li key={hit.id} className="relative py-6">
                  <Chip tone={hit.kind === 'Project' ? 'green' : 'neutral'}>{hit.kind}</Chip>
                  <h2 className="h-card mt-3">
                    <Link href={hit.href} className="after:absolute after:inset-0 hover:text-accent-text">
                      {hit.title}
                    </Link>
                  </h2>
                  {hit.excerpt && <p className="small-copy mt-1.5">{hit.excerpt}</p>}
                </li>
              ))}
            </ol>
            {hits.length === 0 && (
              <p className="text-secondary">
                Try fewer or different words, or browse the{' '}
                <Link href="/blog" className="text-accent-text underline">
                  blog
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

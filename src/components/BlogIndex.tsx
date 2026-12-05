import type { PaginatedDocs } from 'payload'

import Link from 'next/link'

import { type Locale, localePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getCategories } from '@/lib/queries'

import { AdPlacement } from './Ads'
import { FeaturedPostCard, PostGrid, type PostSummary } from './cards'
import { buttonClass, Chip, PageHeader } from './ui'

type Props = {
  locale: Locale
  eyebrow: string
  title: string
  intro?: string | null
  posts: PaginatedDocs<PostSummary>
  /** Language-neutral path of page 1, e.g. `/blog` or `/blog/category/devlog`. Later pages are `${basePath}/page/N`. */
  basePath: string
  /** Slug of the active category chip, if any. */
  activeCategory?: string
}

function PageButton({ href, children }: { href: string | null; children: string }) {
  if (!href) {
    return (
      <span className={buttonClass('ghost', 'opacity-40')} aria-disabled="true">
        {children}
      </span>
    )
  }
  return (
    <Link href={href} className={buttonClass('ghost')}>
      {children}
    </Link>
  )
}

export async function BlogIndex({
  locale,
  eyebrow,
  title,
  intro,
  posts,
  basePath,
  activeCategory,
}: Props) {
  const dict = getDictionary(locale)
  const categories = await getCategories(locale)
  const { docs, page = 1, totalPages, totalDocs, hasNextPage, hasPrevPage } = posts
  const pageHref = (n: number) =>
    localePath(locale, n <= 1 ? basePath : `${basePath}/page/${n}`)

  // The newest post gets the wide card, but only on the first page of the main index.
  const lead = page === 1 && !activeCategory && basePath === '/blog' ? docs[0] : null
  const rest = lead ? docs.slice(1) : docs

  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} intro={intro} />

      <div className="wrap flex flex-wrap items-center justify-between gap-4 pb-8">
        <nav aria-label={dict.blog.categories}>
          <ul className="flex flex-wrap gap-2.5">
            <li>
              <Chip
                href={localePath(locale, '/blog')}
                tone={basePath === '/blog' ? 'red' : 'neutral'}
                current={basePath === '/blog'}
              >
                {dict.blog.all}
              </Chip>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Chip
                  href={localePath(locale, `/blog/category/${c.slug}`)}
                  tone={c.slug === activeCategory ? 'red' : 'neutral'}
                  current={c.slug === activeCategory}
                >
                  {c.name}
                </Chip>
              </li>
            ))}
          </ul>
        </nav>
        <p className="meta">{dict.blog.posts(totalDocs)}</p>
      </div>

      <div className="wrap space-y-10 pb-12">
        {docs.length === 0 && (
          <p className="rounded-2xl border border-line bg-card p-10 text-center text-secondary">
            {dict.blog.empty}
          </p>
        )}
        {lead && <FeaturedPostCard post={lead} locale={locale} />}
        {rest.length > 0 && <PostGrid posts={rest} locale={locale} />}
      </div>

      <AdPlacement place="blog" className="wrap" locale={locale} />

      {totalPages > 1 && (
        <nav
          aria-label={dict.blog.pagination}
          className="wrap flex items-center justify-between gap-4 pb-20 md:pb-24"
        >
          <PageButton href={hasPrevPage ? pageHref(page - 1) : null}>{dict.blog.newer}</PageButton>
          <p className="meta">{dict.blog.pageOf(page, totalPages)}</p>
          <PageButton href={hasNextPage ? pageHref(page + 1) : null}>{dict.blog.older}</PageButton>
        </nav>
      )}
      {totalPages <= 1 && <div className="pb-10 md:pb-14" />}
    </>
  )
}

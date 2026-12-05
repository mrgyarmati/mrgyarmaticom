import type { PaginatedDocs } from 'payload'

import Link from 'next/link'

import { getCategories } from '@/lib/queries'

import { AdPlacement } from './Ads'
import { FeaturedPostCard, PostGrid, type PostSummary } from './cards'
import { buttonClass, Chip, PageHeader } from './ui'

type Props = {
  eyebrow: string
  title: string
  intro?: string | null
  posts: PaginatedDocs<PostSummary>
  /** Path of page 1, e.g. `/blog` or `/blog/category/devlog`. Later pages are `?page=N`-free: `${basePath}/page/N`. */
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

export async function BlogIndex({ eyebrow, title, intro, posts, basePath, activeCategory }: Props) {
  const categories = await getCategories()
  const { docs, page = 1, totalPages, totalDocs, hasNextPage, hasPrevPage } = posts
  const pageHref = (n: number) => (n <= 1 ? basePath : `${basePath}/page/${n}`)

  // The newest post gets the wide card, but only on the first page of the main index.
  const lead = page === 1 && !activeCategory && basePath === '/blog' ? docs[0] : null
  const rest = lead ? docs.slice(1) : docs

  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} intro={intro} />

      <div className="wrap flex flex-wrap items-center justify-between gap-4 pb-8">
        <nav aria-label="Categories">
          <ul className="flex flex-wrap gap-2.5">
            <li>
              <Chip href="/blog" tone={basePath === '/blog' ? 'red' : 'neutral'} current={basePath === '/blog'}>
                All
              </Chip>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Chip
                  href={`/blog/category/${c.slug}`}
                  tone={c.slug === activeCategory ? 'red' : 'neutral'}
                  current={c.slug === activeCategory}
                >
                  {c.name}
                </Chip>
              </li>
            ))}
          </ul>
        </nav>
        <p className="meta">
          {totalDocs} {totalDocs === 1 ? 'post' : 'posts'}
        </p>
      </div>

      <div className="wrap space-y-10 pb-12">
        {docs.length === 0 && (
          <p className="rounded-2xl border border-line bg-card p-10 text-center text-secondary">
            Nothing here yet. The first post is on its way.
          </p>
        )}
        {lead && <FeaturedPostCard post={lead} />}
        {rest.length > 0 && <PostGrid posts={rest} />}
      </div>

      <AdPlacement place="blog" className="wrap" />

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="wrap flex items-center justify-between gap-4 pb-20 md:pb-24">
          <PageButton href={hasPrevPage ? pageHref(page - 1) : null}>Newer</PageButton>
          <p className="meta">
            Page {page} of {totalPages}
          </p>
          <PageButton href={hasNextPage ? pageHref(page + 1) : null}>Older</PageButton>
        </nav>
      )}
      {totalPages <= 1 && <div className="pb-10 md:pb-14" />}
    </>
  )
}

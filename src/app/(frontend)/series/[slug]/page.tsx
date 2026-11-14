import type { Metadata } from 'next'

import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PageHeader } from '@/components/ui'
import { postMeta } from '@/lib/content'
import { getAllSlugs, getSeriesBySlug, getSeriesPosts } from '@/lib/queries'
import { pageMetadata, socialImage } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getAllSlugs('series')).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const series = await getSeriesBySlug(slug)
  if (!series) return {}
  return pageMetadata({
    title: series.title,
    description: series.description,
    path: `/series/${slug}`,
    image: socialImage(series.cover),
  })
}

export default async function SeriesPage({ params }: Props) {
  const { slug } = await params
  const series = await getSeriesBySlug(slug)
  if (!series) notFound()

  const posts = await getSeriesPosts(series.id)
  const total = series.plannedParts ?? posts.length

  return (
    <>
      <PageHeader eyebrow="Series" title={series.title} intro={series.description}>
        <p className="meta mt-4">
          {posts.length} of {total} {total === 1 ? 'part' : 'parts'} published
        </p>
      </PageHeader>

      <div className="wrap pb-20 md:pb-28">
        {posts.length === 0 ? (
          <p className="rounded-2xl border border-line bg-card p-10 text-center text-secondary">
            The first part is still being written.
          </p>
        ) : (
          <ol className="max-w-[780px] divide-y divide-line border-y border-line">
            {posts.map((post, i) => (
              <li key={post.id} className="group relative flex gap-6 py-6">
                <span
                  className="w-10 shrink-0 pt-1 font-mono text-sm font-bold text-accent-text"
                  aria-hidden="true"
                >
                  {String(post.seriesPart ?? i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h2 className="h-card">
                    <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
                      <span className="sr-only">Part {post.seriesPart ?? i + 1}: </span>
                      {post.title}
                    </Link>
                  </h2>
                  <p className="small-copy mt-1.5">{post.excerpt}</p>
                  <p className="meta mt-2.5">{postMeta(post)}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  )
}

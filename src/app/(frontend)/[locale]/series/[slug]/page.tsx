import type { Metadata } from 'next'

import Link from 'next/link'

import { PageHeader } from '@/components/ui'
import { localePath, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { postMeta } from '@/lib/content'
import {
  localizedPaths,
  redirectOrNotFound,
  slugParams,
  getSeriesBySlug,
  getSeriesPosts,
} from '@/lib/queries'
import { pageMetadata, socialImage } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return slugParams('series', params.locale)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const series = await getSeriesBySlug(locale, slug)
  if (!series) return {}
  return pageMetadata({
    locale,
    title: series.title,
    description: series.description,
    path: await localizedPaths('series', series, '/series'),
    image: socialImage(series.cover),
  })
}

export default async function SeriesPage({ params }: Props) {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const dict = getDictionary(locale).seriesPage
  const series = await getSeriesBySlug(locale, slug)
  if (!series) return redirectOrNotFound('series', locale, slug, '/series')

  const posts = await getSeriesPosts(locale, series.id)
  const total = series.plannedParts ?? posts.length

  return (
    <>
      <PageHeader eyebrow={dict.eyebrow} title={series.title} intro={series.description}>
        <p className="meta mt-4">{dict.published(posts.length, total)}</p>
      </PageHeader>

      <div className="wrap pb-20 md:pb-28">
        {posts.length === 0 ? (
          <p className="rounded-2xl border border-line bg-card p-10 text-center text-secondary">
            {dict.empty}
          </p>
        ) : (
          <ol className="max-w-[780px] divide-y divide-line border-y border-line">
            {posts.map((post, i) => (
              <li key={post.id} className="group relative flex gap-6 py-6">
                <span
                  className="w-10 shrink-0 pt-1 font-sans text-sm font-bold text-accent-text"
                  aria-hidden="true"
                >
                  {String(post.seriesPart ?? i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h2 className="h-card">
                    <Link
                      href={localePath(locale, `/blog/${post.slug}`)}
                      className="after:absolute after:inset-0"
                    >
                      <span className="sr-only">{dict.part(post.seriesPart ?? i + 1)}</span>
                      {post.title}
                    </Link>
                  </h2>
                  <p className="small-copy mt-1.5">{post.excerpt}</p>
                  <p className="meta mt-2.5">{postMeta(locale, post)}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  )
}

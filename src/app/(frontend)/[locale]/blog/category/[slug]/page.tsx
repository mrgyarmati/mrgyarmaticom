import type { Metadata } from 'next'

import { BlogIndex } from '@/components/BlogIndex'
import { toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import {
  localizedPaths,
  redirectOrNotFound,
  slugParams,
  getCategoryBySlug,
  getPosts,
} from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return slugParams('categories', params.locale)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const category = await getCategoryBySlug(locale, slug)
  if (!category) return {}
  return pageMetadata({
    locale,
    title: category.name,
    // The editor's description is usually one short line: search engines want a little more.
    description: category.description
      ? `${category.description} ${getDictionary(locale).blog.categoryMore(category.name)}`
      : getDictionary(locale).blog.categoryDescription(category.name),
    path: await localizedPaths('categories', category, '/blog/category'),
  })
}

export default async function CategoryPage({ params }: Props) {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const category = await getCategoryBySlug(locale, slug)
  if (!category) return redirectOrNotFound('categories', locale, slug, '/blog/category')

  const posts = await getPosts(locale, { limit: 60, where: { category: { equals: category.id } } })

  return (
    <BlogIndex
      locale={locale}
      eyebrow={getDictionary(locale).blog.category}
      title={category.name}
      intro={category.description}
      posts={posts}
      basePath={`/blog/category/${slug}`}
      activeCategory={slug}
    />
  )
}

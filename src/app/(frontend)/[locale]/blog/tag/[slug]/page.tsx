import type { Metadata } from 'next'

import { BlogIndex } from '@/components/BlogIndex'
import { toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import {
  localizedPaths,
  redirectOrNotFound,
  slugParams,
  getPosts,
  getTagBySlug,
} from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return slugParams('tags', params.locale)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const dict = getDictionary(locale).blog
  const tag = await getTagBySlug(locale, slug)
  if (!tag) return {}
  return pageMetadata({
    locale,
    title: dict.tagTitle(tag.name),
    description: dict.tagDescription(tag.name),
    path: await localizedPaths('tags', tag, '/blog/tag'),
  })
}

export default async function TagPage({ params }: Props) {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const tag = await getTagBySlug(locale, slug)
  if (!tag) return redirectOrNotFound('tags', locale, slug, '/blog/tag')

  const posts = await getPosts(locale, { limit: 60, where: { tags: { contains: tag.id } } })

  return (
    <BlogIndex
      locale={locale}
      eyebrow={getDictionary(locale).blog.tag}
      title={tag.name}
      posts={posts}
      basePath={`/blog/tag/${slug}`}
    />
  )
}

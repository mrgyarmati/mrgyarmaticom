import type { Metadata } from 'next'

import { notFound } from 'next/navigation'

import { BlogIndex } from '@/components/BlogIndex'
import { toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getAllSlugs, getPosts, getTagBySlug } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  return (await getAllSlugs('tags')).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const dict = getDictionary(locale).blog
  const tag = await getTagBySlug(slug)
  if (!tag) return {}
  return pageMetadata({
    locale,
    title: dict.tagTitle(tag.name),
    description: dict.tagDescription(tag.name),
    path: `/blog/tag/${slug}`,
  })
}

export default async function TagPage({ params }: Props) {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const tag = await getTagBySlug(slug)
  if (!tag) notFound()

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

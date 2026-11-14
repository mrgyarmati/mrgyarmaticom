import type { Metadata } from 'next'

import { notFound } from 'next/navigation'

import { BlogIndex } from '@/components/BlogIndex'
import { getAllSlugs, getPosts, getTaxonomyBySlug } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getAllSlugs('tags')).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const tag = await getTaxonomyBySlug('tags', slug)
  if (!tag) return {}
  return pageMetadata({
    title: `Posts tagged ${tag.name}`,
    description: `Every post tagged ${tag.name}.`,
    path: `/blog/tag/${slug}`,
  })
}

export default async function TagPage({ params }: Props) {
  const { slug } = await params
  const tag = await getTaxonomyBySlug('tags', slug)
  if (!tag) notFound()

  const posts = await getPosts({ limit: 60, where: { tags: { contains: tag.id } } })

  return (
    <BlogIndex
      eyebrow="Tag"
      title={tag.name}
      posts={posts}
      basePath={`/blog/tag/${slug}`}
    />
  )
}

import type { Metadata } from 'next'

import { notFound } from 'next/navigation'

import { BlogIndex } from '@/components/BlogIndex'
import { getAllSlugs, getPosts, getTaxonomyBySlug } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getAllSlugs('categories')).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const category = await getTaxonomyBySlug('categories', slug)
  if (!category) return {}
  return pageMetadata({
    title: category.name,
    description: category.description ?? `Every post filed under ${category.name}.`,
    path: `/blog/category/${slug}`,
  })
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params
  const category = await getTaxonomyBySlug('categories', slug)
  if (!category) notFound()

  const posts = await getPosts({ limit: 60, where: { category: { equals: category.id } } })

  return (
    <BlogIndex
      eyebrow="Category"
      title={category.name}
      intro={category.description}
      posts={posts}
      basePath={`/blog/category/${slug}`}
      activeCategory={slug}
    />
  )
}

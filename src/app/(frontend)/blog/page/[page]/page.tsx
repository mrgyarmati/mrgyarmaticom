import type { Metadata } from 'next'

import { notFound, redirect } from 'next/navigation'

import { BlogIndex } from '@/components/BlogIndex'
import { getPosts } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ page: string }> }

export async function generateStaticParams() {
  const { totalPages } = await getPosts()
  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => ({ page: String(i + 2) }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params
  return pageMetadata({ title: `Blog — page ${page}`, path: `/blog/page/${page}` })
}

export default async function BlogPaginatedPage({ params }: Props) {
  const { page: raw } = await params
  const page = Number(raw)
  if (!Number.isInteger(page) || page < 1) notFound()
  if (page === 1) redirect('/blog')

  const posts = await getPosts({ page })
  if (posts.docs.length === 0) notFound()

  return (
    <BlogIndex
      eyebrow="The blog"
      title="Build notes from a one-person studio"
      posts={posts}
      basePath="/blog"
    />
  )
}

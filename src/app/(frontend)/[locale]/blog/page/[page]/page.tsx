import type { Metadata } from 'next'

import { notFound, redirect } from 'next/navigation'

import { BlogIndex } from '@/components/BlogIndex'
import { defaultLocale, localePath, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getPosts } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; page: string }> }

export async function generateStaticParams() {
  // The number of pages is the same in both languages.
  const { totalPages } = await getPosts(defaultLocale)
  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => ({ page: String(i + 2) }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, page } = await params
  const locale = toLocale(raw)
  return pageMetadata({
    locale,
    title: getDictionary(locale).blog.pageTitle(page),
    path: `/blog/page/${page}`,
  })
}

export default async function BlogPaginatedPage({ params }: Props) {
  const { locale: raw, page: rawPage } = await params
  const locale = toLocale(raw)
  const dict = getDictionary(locale).blog
  const page = Number(rawPage)
  if (!Number.isInteger(page) || page < 1) notFound()
  if (page === 1) redirect(localePath(locale, '/blog'))

  const posts = await getPosts(locale, { page })
  if (posts.docs.length === 0) notFound()

  return (
    <BlogIndex
      locale={locale}
      eyebrow={dict.eyebrow}
      title={dict.title}
      posts={posts}
      basePath="/blog"
    />
  )
}

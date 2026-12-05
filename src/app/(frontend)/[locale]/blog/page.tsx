import type { Metadata } from 'next'

import { BlogIndex } from '@/components/BlogIndex'
import { toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getPosts } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const dict = getDictionary(locale).blog
  return pageMetadata({
    locale,
    title: dict.metaTitle,
    description: dict.metaDescription,
    path: '/blog',
  })
}

export default async function BlogPage({ params }: Props) {
  const locale = toLocale((await params).locale)
  const dict = getDictionary(locale).blog
  const posts = await getPosts(locale, { page: 1 })
  return (
    <BlogIndex
      locale={locale}
      eyebrow={dict.eyebrow}
      title={dict.title}
      intro={dict.intro}
      posts={posts}
      basePath="/blog"
    />
  )
}

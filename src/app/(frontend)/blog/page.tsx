import { BlogIndex } from '@/components/BlogIndex'
import { getPosts } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

const intro =
  'Devlogs, tutorials, postmortems and the occasional rant about tilemaps. New posts most Fridays.'

export const metadata = pageMetadata({ title: 'Blog', description: intro, path: '/blog' })

export default async function BlogPage() {
  const posts = await getPosts({ page: 1 })
  return (
    <BlogIndex
      eyebrow="The blog"
      title="Build notes from a one-person studio"
      intro={intro}
      posts={posts}
      basePath="/blog"
    />
  )
}

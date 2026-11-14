import type { MetadataRoute } from 'next'

import { serverUrl } from '@/lib/preview'
import { getAllSlugs } from '@/lib/queries'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, projects, categories, tags, series] = await Promise.all([
    getAllSlugs('posts'),
    getAllSlugs('projects'),
    getAllSlugs('categories'),
    getAllSlugs('tags'),
    getAllSlugs('series'),
  ])

  const group = (prefix: string, docs: { slug: string; updatedAt: string }[]) =>
    docs.map(({ slug, updatedAt }) => ({
      url: `${serverUrl}${prefix}/${slug}`,
      lastModified: new Date(updatedAt),
    }))

  const newestPost = posts.reduce<Date | undefined>((latest, { updatedAt }) => {
    const d = new Date(updatedAt)
    return !latest || d > latest ? d : latest
  }, undefined)

  return [
    { url: serverUrl, lastModified: newestPost },
    { url: `${serverUrl}/blog`, lastModified: newestPost },
    { url: `${serverUrl}/projects` },
    { url: `${serverUrl}/about` },
    ...group('/blog', posts),
    ...group('/projects', projects),
    ...group('/series', series),
    ...group('/blog/category', categories),
    ...group('/blog/tag', tags),
  ]
}

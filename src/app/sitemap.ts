import type { MetadataRoute } from 'next'

import { defaultLocale, htmlLang, localePath, locales } from '@/i18n/config'
import { legalPath, legalSlugs, legalUpdated } from '@/legal'
import { serverUrl } from '@/lib/preview'
import { getAllSlugs } from '@/lib/queries'
import { type PagePath, pathIn, slugPaths } from '@/lib/seo'

/** One entry per page per language, each listing its translations (hreflang). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, projects, categories, tags, series] = await Promise.all([
    getAllSlugs('posts'),
    getAllSlugs('projects'),
    getAllSlugs('categories'),
    getAllSlugs('tags'),
    getAllSlugs('series'),
  ])

  const url = (locale: (typeof locales)[number], path: string) =>
    `${serverUrl}${localePath(locale, path)}`.replace(/\/$/, '') || serverUrl

  const entry = (path: PagePath, lastModified?: Date): MetadataRoute.Sitemap =>
    locales.map((locale) => ({
      url: url(locale, pathIn(path, locale)),
      lastModified,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((l) => [htmlLang[l], url(l, pathIn(path, l))])),
          'x-default': url(defaultLocale, pathIn(path, defaultLocale)),
        },
      },
    }))

  // Slugs are per language, so each language's URL uses its own.
  const group = (prefix: string, docs: Awaited<ReturnType<typeof getAllSlugs>>) =>
    docs.flatMap(({ slugs, updatedAt }) => entry(slugPaths(prefix, slugs), new Date(updatedAt)))

  const newestPost = posts.reduce<Date | undefined>((latest, { updatedAt }) => {
    const d = new Date(updatedAt)
    return !latest || d > latest ? d : latest
  }, undefined)

  return [
    ...entry('/', newestPost),
    ...entry('/blog', newestPost),
    ...entry('/projects'),
    ...entry('/about'),
    ...legalSlugs.flatMap((slug) => entry(legalPath(slug), new Date(legalUpdated))),
    ...group('/blog', posts),
    ...group('/projects', projects),
    ...group('/series', series),
    ...group('/blog/category', categories),
    ...group('/blog/tag', tags),
  ]
}

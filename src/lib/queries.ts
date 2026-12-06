import type { Where } from 'payload'

import config from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Category, Post, Project, Series, Tag } from '@/payload-types'

import { type Locale, locales } from '@/i18n/config'
import { siteDefaults } from '@/i18n/site-defaults'

export const POSTS_PER_PAGE = 9

const client = cache(async () => getPayload({ config }))

/** True when an editor opened the page through the admin panel's preview link. */
async function isDraft(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false // outside a request (build-time helpers, feeds)
  }
}

const published: Where = { _status: { equals: 'published' } }

// Every read names the language it wants. Payload falls back to the other language
// for any field that has not been translated yet (see `localization` in payload.config.ts).

/** Site settings, with any still-empty text filled from the per-language defaults. */
export const getSiteSettings = cache(async (locale: Locale) => {
  const payload = await client()
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 2, locale })
  const defaults = siteDefaults[locale]
  return {
    ...settings,
    tagline: settings.tagline || defaults.tagline,
    description: settings.description || defaults.description,
    home: {
      ...settings.home,
      eyebrow: settings.home?.eyebrow || defaults.home.eyebrow,
      title: settings.home?.title || defaults.home.title,
      intro: settings.home?.intro || defaults.home.intro,
      portraitCaption: settings.home?.portraitCaption || defaults.home.portraitCaption,
    },
    about: { ...settings.about, heading: settings.about?.heading || defaults.about.heading },
  }
})

/** Header and footer menus; an empty menu falls back to Blog / Projects / About. */
export const getNavigation = cache(async (locale: Locale) => {
  const payload = await client()
  const nav = await payload.findGlobal({ slug: 'navigation', depth: 0, locale })
  const fallback = siteDefaults[locale].nav
  return {
    header: nav.header?.length ? nav.header : fallback,
    footer: nav.footer?.length ? nav.footer : fallback,
  }
})

export async function getPosts(
  locale: Locale,
  {
    page = 1,
    limit = POSTS_PER_PAGE,
    where,
  }: { page?: number; limit?: number; where?: Where } = {},
) {
  const payload = await client()
  return payload.find({
    collection: 'posts',
    locale,
    depth: 1,
    page,
    limit,
    sort: '-publishedAt',
    where: where ? { and: [published, where] } : published,
    select: {
      title: true,
      slug: true,
      excerpt: true,
      coverImage: true,
      category: true,
      series: true,
      seriesPart: true,
      publishedAt: true,
      content: true,
    },
  })
}

export const getPostBySlug = cache(async (locale: Locale, slug: string): Promise<Post | null> => {
  const payload = await client()
  const draft = await isDraft()
  const { docs } = await payload.find({
    collection: 'posts',
    locale,
    depth: 2,
    limit: 1,
    draft,
    where: draft ? { slug: { equals: slug } } : { and: [published, { slug: { equals: slug } }] },
  })
  return docs[0] ?? null
})

/** Slugs are shared by both languages, so this needs no locale. */
export async function getAllSlugs(
  collection: 'posts' | 'projects' | 'categories' | 'tags' | 'series',
) {
  const payload = await client()
  const hasDrafts = collection === 'posts' || collection === 'projects'
  const { docs } = await payload.find({
    collection,
    depth: 0,
    limit: 1000,
    pagination: false,
    where: hasDrafts ? published : undefined,
    select: { slug: true, updatedAt: true },
  })
  return docs as { slug: string; updatedAt: string }[]
}

const idOf = (value: number | { id: number } | null | undefined) =>
  typeof value === 'object' ? value?.id : value

/** Category and tag ids that at least one published post uses. */
const getUsedTaxonomy = cache(async () => {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'posts',
    depth: 0,
    pagination: false,
    where: published,
    select: { category: true, tags: true },
  })
  const categories = new Set<number>()
  const tags = new Set<number>()
  for (const post of docs) {
    const category = idOf(post.category)
    if (category) categories.add(category)
    for (const tag of post.tags ?? []) {
      const id = idOf(tag)
      if (id) tags.add(id)
    }
  }
  return { categories, tags }
})

/** Categories with at least one published post (empty ones stay hidden until used). */
export async function getCategories(locale: Locale): Promise<Category[]> {
  const payload = await client()
  const [{ docs }, used] = await Promise.all([
    payload.find({ collection: 'categories', locale, limit: 100, sort: 'name', depth: 0 }),
    getUsedTaxonomy(),
  ])
  return docs.filter((category) => used.categories.has(category.id))
}

/** Tags with at least one published post (empty ones stay hidden until used). */
export async function getTags(): Promise<Tag[]> {
  const payload = await client()
  const [{ docs }, used] = await Promise.all([
    payload.find({ collection: 'tags', limit: 200, sort: 'name', depth: 0 }),
    getUsedTaxonomy(),
  ])
  return docs.filter((tag) => used.tags.has(tag.id))
}

export async function getCategoryBySlug(locale: Locale, slug: string): Promise<Category | null> {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'categories',
    locale,
    limit: 1,
    depth: 0,
    where: { slug: { equals: slug } },
  })
  return docs[0] ?? null
}

export async function getTagBySlug(slug: string): Promise<Tag | null> {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'tags',
    limit: 1,
    depth: 0,
    where: { slug: { equals: slug } },
  })
  return docs[0] ?? null
}

export async function getSeriesBySlug(locale: Locale, slug: string): Promise<Series | null> {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'series',
    locale,
    limit: 1,
    depth: 1,
    joins: false,
    where: { slug: { equals: slug } },
  })
  return docs[0] ?? null
}

/** Published parts of a series, in reading order. */
export async function getSeriesPosts(locale: Locale, seriesId: number): Promise<Post[]> {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'posts',
    locale,
    depth: 1,
    limit: 200,
    pagination: false,
    sort: ['seriesPart', 'publishedAt'],
    where: { and: [published, { series: { equals: seriesId } }] },
  })
  return docs
}

export async function getProjects(locale: Locale): Promise<Project[]> {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'projects',
    locale,
    depth: 1,
    limit: 100,
    sort: ['order', '-createdAt'],
    joins: false,
    where: published,
  })
  return docs
}

export const getProjectBySlug = cache(
  async (locale: Locale, slug: string): Promise<Project | null> => {
    const payload = await client()
    const draft = await isDraft()
    const { docs } = await payload.find({
      collection: 'projects',
      locale,
      depth: 2,
      limit: 1,
      draft,
      joins: false,
      where: draft ? { slug: { equals: slug } } : { and: [published, { slug: { equals: slug } }] },
    })
    return docs[0] ?? null
  },
)

export async function countProjectPosts(projectId: number): Promise<number> {
  const payload = await client()
  const { totalDocs } = await payload.count({
    collection: 'posts',
    where: { and: [published, { project: { equals: projectId } }] },
  })
  return totalDocs
}

export type SearchHit = {
  id: number
  title: string
  excerpt: string
  /** Language-neutral path, e.g. `/blog/some-post`. */
  path: string
  kind: 'post' | 'project'
}

/**
 * Search in the visitor's language first, then in the other one, so content that has only
 * been written in one language is still found (and shown in the language it exists in).
 */
export async function searchSite(locale: Locale, query: string): Promise<SearchHit[]> {
  const hits = await searchIn(locale, query)
  if (hits.length >= 20) return hits
  const seen = new Set(hits.map((hit) => hit.id))
  for (const other of locales.filter((l) => l !== locale)) {
    for (const hit of await searchIn(other, query)) {
      if (!seen.has(hit.id)) {
        seen.add(hit.id)
        hits.push(hit)
      }
    }
  }
  return hits.slice(0, 20)
}

/** One language of the plugin-maintained index: every word must appear somewhere. */
async function searchIn(locale: Locale, query: string): Promise<SearchHit[]> {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'search',
    locale,
    fallbackLocale: false,
    depth: 0,
    limit: 20,
    sort: '-priority',
    where: {
      or: [{ title: { like: query } }, { excerpt: { like: query } }, { text: { like: query } }],
    },
    select: { title: true, excerpt: true, slug: true, doc: true },
  })
  return docs
    .filter((d) => d.slug)
    .map((d) => {
      const isProject = d.doc.relationTo === 'projects'
      return {
        id: d.id,
        title: d.title ?? '',
        excerpt: d.excerpt ?? '',
        path: `${isProject ? '/projects' : '/blog'}/${d.slug}`,
        kind: isProject ? 'project' : 'post',
      }
    })
}

export type PublicComment = { id: number; name: string; body: string; createdAt: string }

/** Approved comments for a post, oldest first. Comments are shared by both languages. */
export async function getComments(postId: number): Promise<PublicComment[]> {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'comments',
    depth: 0,
    limit: 200,
    pagination: false,
    sort: 'createdAt',
    where: { and: [{ post: { equals: postId } }, { status: { equals: 'approved' } }] },
    select: { name: true, body: true, createdAt: true },
  })
  return docs.map(({ id, name, body, createdAt }) => ({ id, name, body, createdAt }))
}

/** Other posts worth reading next: same category first, then the most recent. */
export async function getRelatedPosts(locale: Locale, post: Post, limit = 3): Promise<Post[]> {
  const categoryId = typeof post.category === 'object' ? post.category.id : post.category
  const notThis: Where = { id: { not_equals: post.id } }
  const same = await getPosts(locale, {
    limit,
    where: { and: [notThis, { category: { equals: categoryId } }] },
  })
  if (same.docs.length >= limit) return same.docs as Post[]

  const exclude = [post.id, ...same.docs.map((d) => d.id)]
  const rest = await getPosts(locale, {
    limit: limit - same.docs.length,
    where: { id: { not_in: exclude } },
  })
  return [...same.docs, ...rest.docs] as Post[]
}

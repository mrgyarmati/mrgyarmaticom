import type { Where } from 'payload'

import config from '@payload-config'
import { draftMode } from 'next/headers'
import { notFound, permanentRedirect } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Category, Post, Project, Series, Tag } from '@/payload-types'

import { type Locale, localePath, locales, toLocale } from '@/i18n/config'
import { siteDefaults } from '@/i18n/site-defaults'
import { type PagePath, slugPaths } from '@/lib/seo'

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

/** Collections whose slug is per language. */
export type SlugCollection = 'posts' | 'projects' | 'categories' | 'tags' | 'series'
export type Slugs = Record<Locale, string>
const draftable = (collection: SlugCollection) =>
  collection === 'posts' || collection === 'projects'

/**
 * Each language's own slug, from a `locale: 'all'` read. A language without its own slug (not
 * translated yet) uses the default language's, else any: that URL still works (see `bySlug`).
 */
function fillSlugs(raw: unknown): Slugs | null {
  const own = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<Locale, string | null>>
  const any = own[locales[0]] || locales.map((l) => own[l]).find(Boolean)
  if (!any) return null
  return Object.fromEntries(locales.map((l) => [l, own[l] || any])) as Slugs
}

/** Every language's slug for one document (for hreflang links and the language switch). */
export async function getSlugs(collection: SlugCollection, id: number): Promise<Slugs | null> {
  const payload = await client()
  const doc = await payload
    .findByID({
      collection,
      id,
      locale: 'all',
      depth: 0,
      draft: draftable(collection) ? await isDraft() : undefined,
      select: { slug: true },
    })
    .catch(() => null)
  return fillSlugs((doc as { slug?: unknown } | null)?.slug)
}

/**
 * A slug that belongs to another language: an old link (slugs used to be shared) or the
 * language switch before it knew the translated slug. Returns the document and its slug in
 * `locale` (null when it has none of its own yet).
 */
async function otherLanguageMatch(
  collection: SlugCollection,
  locale: Locale,
  slug: string,
): Promise<{ id: number; own: string | null } | null> {
  const payload = await client()
  const draft = draftable(collection) && (await isDraft())
  for (const other of locales.filter((l) => l !== locale)) {
    const { docs } = await payload.find({
      collection,
      locale: other,
      limit: 1,
      depth: 0,
      draft,
      where:
        draftable(collection) && !draft
          ? { and: [published, { slug: { equals: slug } }] }
          : { slug: { equals: slug } },
      select: { slug: true },
    })
    if (!docs[0]) continue
    const doc = await payload.findByID({
      collection,
      id: docs[0].id,
      locale: 'all',
      depth: 0,
      draft,
      select: { slug: true },
    })
    const own = ((doc as { slug?: unknown }).slug ?? {}) as Partial<Record<Locale, string | null>>
    return { id: docs[0].id, own: own[locale] || null }
  }
  return null
}

/**
 * Finds a document by its slug in `locale`; if it has no slug of its own in that language yet,
 * the other language's slug finds it too. `query` runs the collection's own find.
 */
async function bySlug<T>(
  collection: SlugCollection,
  locale: Locale,
  slug: string,
  query: (where: Where) => Promise<T | undefined>,
): Promise<T | null> {
  const found = await query({ slug: { equals: slug } })
  if (found) return found
  const match = await otherLanguageMatch(collection, locale, slug)
  if (!match || match.own) return null
  return (await query({ id: { equals: match.id } })) ?? null
}

/**
 * When a page is not found: if the slug is another language's, the slug to redirect to.
 */
export async function translatedSlug(
  collection: SlugCollection,
  locale: Locale,
  slug: string,
): Promise<string | null> {
  const match = await otherLanguageMatch(collection, locale, slug)
  return match?.own && match.own !== slug ? match.own : null
}

// Every read names the language it wants. Payload falls back to the other language
// for any field that has not been translated yet (see `localization` in payload.config.ts).

/** Site settings, with any still-empty text filled from the per-language defaults. */
export const getSiteSettings = cache(async (locale: Locale) => {
  const payload = await client()
  // The texts below have per-language defaults, so they are read without falling back to the
  // other language: an empty English field must show the English default (e.g. "Peter
  // Gyarmati"), not the Hungarian text.
  const [settings, own] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', depth: 2, locale }),
    payload.findGlobal({ slug: 'site-settings', depth: 0, locale, fallbackLocale: false }),
  ])
  const defaults = siteDefaults[locale]
  return {
    ...settings,
    authorName: own.authorName || defaults.authorName,
    tagline: own.tagline || defaults.tagline,
    description: own.description || defaults.description,
    home: {
      ...settings.home,
      eyebrow: own.home?.eyebrow || defaults.home.eyebrow,
      title: own.home?.title || defaults.home.title,
      intro: own.home?.intro || defaults.home.intro,
      portraitCaption: own.home?.portraitCaption || defaults.home.portraitCaption,
    },
    about: { ...settings.about, heading: own.about?.heading || defaults.about.heading },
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
  return bySlug('posts', locale, slug, async (where) => {
    const { docs } = await payload.find({
      collection: 'posts',
      locale,
      depth: 2,
      limit: 1,
      draft,
      where: draft ? where : { and: [published, where] },
    })
    return docs[0]
  })
})

/** Every published document's slug in each language, for static params and the sitemap. */
export async function getAllSlugs(
  collection: SlugCollection,
): Promise<{ slugs: Slugs; updatedAt: string }[]> {
  const payload = await client()
  const { docs } = await payload.find({
    collection,
    locale: 'all',
    depth: 0,
    limit: 1000,
    pagination: false,
    where: draftable(collection) ? published : undefined,
    select: { slug: true, updatedAt: true },
  })
  return docs.flatMap((doc) => {
    const slugs = fillSlugs((doc as { slug?: unknown }).slug)
    return slugs ? [{ slugs, updatedAt: doc.updatedAt }] : []
  })
}

/** Where each collection's pages live, without the language prefix. */
const slugPrefixes: Record<SlugCollection, string> = {
  posts: '/blog',
  projects: '/projects',
  series: '/series',
  categories: '/blog/category',
  tags: '/blog/tag',
}

/**
 * Pages whose slug differs between the languages, as per-language paths without the language
 * prefix. The language switch links straight to the translated page with it (no redirect).
 * Content changes revalidate the whole site, so the list stays current.
 */
export const getTranslatedPaths = cache(async (): Promise<Slugs[]> => {
  const all = await Promise.all(
    (Object.keys(slugPrefixes) as SlugCollection[]).map(async (collection) =>
      (await getAllSlugs(collection)).map(({ slugs }) => ({ collection, slugs })),
    ),
  )
  return all
    .flat()
    .filter(({ slugs }) => new Set(locales.map((l) => slugs[l])).size > 1)
    .map(
      ({ collection, slugs }) =>
        Object.fromEntries(
          locales.map((l) => [l, `${slugPrefixes[collection]}/${slugs[l]}`]),
        ) as Slugs,
    )
})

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
export async function getTags(locale: Locale): Promise<Tag[]> {
  const payload = await client()
  const [{ docs }, used] = await Promise.all([
    payload.find({ collection: 'tags', locale, limit: 200, sort: 'name', depth: 0 }),
    getUsedTaxonomy(),
  ])
  return docs.filter((tag) => used.tags.has(tag.id))
}

export async function getCategoryBySlug(locale: Locale, slug: string): Promise<Category | null> {
  const payload = await client()
  return bySlug('categories', locale, slug, async (where) => {
    const { docs } = await payload.find({
      collection: 'categories',
      locale,
      limit: 1,
      depth: 0,
      where,
    })
    return docs[0]
  })
}

export async function getTagBySlug(locale: Locale, slug: string): Promise<Tag | null> {
  const payload = await client()
  return bySlug('tags', locale, slug, async (where) => {
    const { docs } = await payload.find({ collection: 'tags', locale, limit: 1, depth: 0, where })
    return docs[0]
  })
}

export async function getSeriesBySlug(locale: Locale, slug: string): Promise<Series | null> {
  const payload = await client()
  return bySlug('series', locale, slug, async (where) => {
    const { docs } = await payload.find({
      collection: 'series',
      locale,
      limit: 1,
      depth: 1,
      joins: false,
      where,
    })
    return docs[0]
  })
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
    return bySlug('projects', locale, slug, async (where) => {
      const { docs } = await payload.find({
        collection: 'projects',
        locale,
        depth: 2,
        limit: 1,
        draft,
        joins: false,
        where: draft ? where : { and: [published, where] },
      })
      return docs[0]
    })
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

/** A document page's path in each language (for hreflang, canonical and the language switch). */
export async function localizedPaths(
  collection: SlugCollection,
  doc: { id: number; slug: string },
  prefix: string,
): Promise<PagePath> {
  const slugs = await getSlugs(collection, doc.id)
  return slugs ? slugPaths(prefix, slugs) : `${prefix}/${doc.slug}`
}

/**
 * For a slug with no page in this language: redirect when it is another language's slug of a
 * translated page (old shared-slug links, the language switch without JavaScript), else 404.
 */
export async function redirectOrNotFound(
  collection: SlugCollection,
  locale: Locale,
  slug: string,
  prefix: string,
): Promise<never> {
  const target = await translatedSlug(collection, locale, slug)
  if (target) permanentRedirect(localePath(locale, `${prefix}/${target}`))
  notFound()
}

/** Static params for a `[slug]` page in one language (`params` come from the [locale] layout). */
export async function slugParams(collection: SlugCollection, rawLocale: string) {
  const locale = toLocale(rawLocale)
  return (await getAllSlugs(collection)).map(({ slugs }) => ({ slug: slugs[locale] }))
}

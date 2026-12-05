import type { Where } from 'payload'

import config from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Category, Post, Project, Series, Tag } from '@/payload-types'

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

export const getSiteSettings = cache(async () => {
  const payload = await client()
  return payload.findGlobal({ slug: 'site-settings', depth: 2 })
})

export const getNavigation = cache(async () => {
  const payload = await client()
  return payload.findGlobal({ slug: 'navigation', depth: 0 })
})

export async function getPosts({
  page = 1,
  limit = POSTS_PER_PAGE,
  where,
}: { page?: number; limit?: number; where?: Where } = {}) {
  const payload = await client()
  return payload.find({
    collection: 'posts',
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

export const getPostBySlug = cache(async (slug: string): Promise<Post | null> => {
  const payload = await client()
  const draft = await isDraft()
  const { docs } = await payload.find({
    collection: 'posts',
    depth: 2,
    limit: 1,
    draft,
    where: draft ? { slug: { equals: slug } } : { and: [published, { slug: { equals: slug } }] },
  })
  return docs[0] ?? null
})

export async function getAllSlugs(collection: 'posts' | 'projects' | 'categories' | 'tags' | 'series') {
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

export async function getCategories(): Promise<Category[]> {
  const payload = await client()
  const { docs } = await payload.find({ collection: 'categories', limit: 100, sort: 'name', depth: 0 })
  return docs
}

export async function getTags(): Promise<Tag[]> {
  const payload = await client()
  const { docs } = await payload.find({ collection: 'tags', limit: 200, sort: 'name', depth: 0 })
  return docs
}

export async function getTaxonomyBySlug<T extends 'categories' | 'tags'>(
  collection: T,
  slug: string,
): Promise<(T extends 'categories' ? Category : Tag) | null> {
  const payload = await client()
  const { docs } = await payload.find({
    collection,
    limit: 1,
    depth: 0,
    where: { slug: { equals: slug } },
  })
  return (docs[0] as unknown as (T extends 'categories' ? Category : Tag) | undefined) ?? null
}

export async function getSeriesBySlug(slug: string): Promise<Series | null> {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'series',
    limit: 1,
    depth: 1,
    joins: false,
    where: { slug: { equals: slug } },
  })
  return docs[0] ?? null
}

/** Published parts of a series, in reading order. */
export async function getSeriesPosts(seriesId: number): Promise<Post[]> {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 200,
    pagination: false,
    sort: ['seriesPart', 'publishedAt'],
    where: { and: [published, { series: { equals: seriesId } }] },
  })
  return docs
}

export async function getProjects(): Promise<Project[]> {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'projects',
    depth: 1,
    limit: 100,
    sort: ['order', '-createdAt'],
    joins: false,
    where: published,
  })
  return docs
}

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  const payload = await client()
  const draft = await isDraft()
  const { docs } = await payload.find({
    collection: 'projects',
    depth: 2,
    limit: 1,
    draft,
    joins: false,
    where: draft ? { slug: { equals: slug } } : { and: [published, { slug: { equals: slug } }] },
  })
  return docs[0] ?? null
})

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
  href: string
  kind: 'Post' | 'Project'
}

/** Full-text-ish search over the plugin-maintained index: every word must appear somewhere. */
export async function searchSite(query: string): Promise<SearchHit[]> {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'search',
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
        href: `${isProject ? '/projects' : '/blog'}/${d.slug}`,
        kind: isProject ? 'Project' : 'Post',
      }
    })
}

export type PublicComment = { id: number; name: string; body: string; createdAt: string }

/** Approved comments for a post, oldest first. */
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
export async function getRelatedPosts(post: Post, limit = 3): Promise<Post[]> {
  const categoryId = typeof post.category === 'object' ? post.category.id : post.category
  const notThis: Where = { id: { not_equals: post.id } }
  const same = await getPosts({
    limit,
    where: { and: [notThis, { category: { equals: categoryId } }] },
  })
  if (same.docs.length >= limit) return same.docs as Post[]

  const exclude = [post.id, ...same.docs.map((d) => d.id)]
  const rest = await getPosts({
    limit: limit - same.docs.length,
    where: { id: { not_in: exclude } },
  })
  return [...same.docs, ...rest.docs] as Post[]
}

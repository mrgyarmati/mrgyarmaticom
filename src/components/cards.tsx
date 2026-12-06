import Link from 'next/link'

import type { Post, Project } from '@/payload-types'

import { type Locale, localePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { populated, postMeta } from '@/lib/content'

import { Icon, type IconName } from './Icons'
import { MediaImage } from './MediaImage'
import { Chip } from './ui'

export type PostSummary = Pick<Post, 'title' | 'slug' | 'excerpt' | 'content'> &
  Partial<Pick<Post, 'coverImage' | 'category' | 'publishedAt' | 'series' | 'seriesPart'>>

function CoverFallback() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--accent-wash),transparent_60%)] bg-elevated"
    />
  )
}

export function PostCard({
  post,
  locale,
  priority,
}: {
  post: PostSummary
  locale: Locale
  priority?: boolean
}) {
  const category = populated(post.category)

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-card transition-colors hover:border-line-strong">
      <div className="relative aspect-[384/210] overflow-hidden bg-elevated">
        <CoverFallback />
        <MediaImage
          media={post.coverImage}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {category && (
          <span className="absolute top-3.5 left-3.5 rounded-full bg-navy/85 px-2.5 py-1 font-sans text-[11px] leading-6 font-bold text-cream">
            {category.name}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 px-[18px] pt-[18px] pb-5">
        <p className="meta">{postMeta(locale, post)}</p>
        <h3 className="h-card">
          <Link
            href={localePath(locale, `/blog/${post.slug}`)}
            className="after:absolute after:inset-0"
          >
            {post.title}
          </Link>
        </h3>
        <p className="small-copy line-clamp-3">{post.excerpt}</p>
      </div>
    </article>
  )
}

export function PostGrid({ posts, locale }: { posts: PostSummary[]; locale: Locale }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} locale={locale} />
      ))}
    </div>
  )
}

/** Wide card for the newest post at the top of the blog index. */
export function FeaturedPostCard({ post, locale }: { post: PostSummary; locale: Locale }) {
  const dict = getDictionary(locale)
  const category = populated(post.category)
  const series = populated(post.series)

  return (
    <article className="group relative grid overflow-hidden rounded-[20px] border border-line bg-card transition-colors hover:border-line-strong md:grid-cols-[minmax(0,520px)_1fr]">
      <div className="relative aspect-[16/10] overflow-hidden bg-elevated md:aspect-auto md:min-h-[334px]">
        <CoverFallback />
        <MediaImage
          media={post.coverImage}
          alt=""
          fill
          priority
          sizes="(min-width: 768px) 520px, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col justify-center gap-4 p-6 md:px-11 md:py-10">
        <div className="flex flex-wrap items-center gap-3">
          {category && <Chip tone="red">{category.name}</Chip>}
          {series && (
            <span className="meta !text-accent-text uppercase">
              {series.title}
              {post.seriesPart ? ` — ${dict.blog.part(post.seriesPart)}` : ''}
            </span>
          )}
        </div>
        <h2 className="h-section">
          <Link
            href={localePath(locale, `/blog/${post.slug}`)}
            className="after:absolute after:inset-0"
          >
            {post.title}
          </Link>
        </h2>
        <p className="small-copy">{post.excerpt}</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="meta">{postMeta(locale, post)}</p>
          <span className="arrow-link" aria-hidden="true">
            {dict.blog.readPost} <Icon name="arrow" size={14} />
          </span>
        </div>
      </div>
    </article>
  )
}

export const stageTone: Record<Project['stage'], 'red' | 'green' | 'neutral'> = {
  'in-development': 'red',
  released: 'green',
  prototype: 'neutral',
  'on-hold': 'neutral',
}

const linkIcons: Record<string, IconName> = {
  steam: 'gamepad',
  itch: 'gamepad',
  github: 'code',
  website: 'globe',
}

export function projectFacts(project: Pick<Project, 'engine' | 'platforms'>): string {
  return [project.engine, project.platforms?.join(' + ')].filter(Boolean).join(' — ')
}

export function StoreLinks({ links }: { links: Project['links'] }) {
  if (!links?.length) return null
  return (
    <ul className="flex flex-wrap gap-2.5">
      {links.map(({ kind, label, url, id }) => (
        <li key={id ?? url}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 inline-flex h-[38px] items-center gap-2 rounded-full border border-line-strong px-3 font-sans text-xs font-semibold text-secondary transition-colors hover:text-ink"
          >
            <Icon name={linkIcons[kind] ?? 'external'} size={13} />
            {label}
          </a>
        </li>
      ))}
    </ul>
  )
}

export function ProjectCard({
  project,
  devlogCount,
  locale,
}: {
  project: Project
  devlogCount: number
  locale: Locale
}) {
  const dict = getDictionary(locale)
  const facts = projectFacts(project)

  return (
    <article className="group relative grid overflow-hidden rounded-[20px] border border-line bg-card transition-colors hover:border-line-strong md:grid-cols-[minmax(0,440px)_1fr]">
      <div className="relative aspect-[16/10] overflow-hidden bg-elevated md:aspect-auto md:min-h-[300px]">
        <CoverFallback />
        <MediaImage
          media={project.cover}
          alt=""
          fill
          sizes="(min-width: 768px) 440px, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col justify-center gap-3.5 p-6 md:px-10 md:py-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Chip tone={stageTone[project.stage]}>{dict.projects.stage[project.stage]}</Chip>
          {facts && <p className="meta uppercase">{facts}</p>}
        </div>
        <h2 className="font-display text-[2.125rem] leading-none font-bold tracking-wide text-ink uppercase">
          <Link
            href={localePath(locale, `/projects/${project.slug}`)}
            className="after:absolute after:inset-0"
          >
            {project.title}
          </Link>
        </h2>
        <p className="small-copy">{project.blurb}</p>
        <StoreLinks links={project.links} />
        <span className="arrow-link" aria-hidden="true">
          {devlogCount > 0 ? dict.projects.devlogCount(devlogCount) : dict.projects.projectPage}
          <Icon name="arrow" size={14} />
        </span>
      </div>
    </article>
  )
}

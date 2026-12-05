import Image from 'next/image'

import { AdPlacement } from '@/components/Ads'
import { PostGrid, projectFacts, projectStatus } from '@/components/cards'
import { Icon } from '@/components/Icons'
import { MediaImage } from '@/components/MediaImage'
import { NewsletterForm } from '@/components/NewsletterForm'
import { ArrowLink, ButtonLink, Chip } from '@/components/ui'
import { parseHighlight, populated } from '@/lib/content'
import { serverUrl } from '@/lib/preview'
import {
  countProjectPosts,
  getCategories,
  getPosts,
  getSiteSettings,
  getTags,
} from '@/lib/queries'
import { alternates, jsonLd } from '@/lib/seo'

export const metadata = { alternates: alternates('/') }

export default async function HomePage() {
  const [settings, latest, categories, tags] = await Promise.all([
    getSiteSettings(),
    getPosts({ limit: 3 }),
    getCategories(),
    getTags(),
  ])
  const home = settings.home ?? {}
  const featured = populated(home.featuredProject)
  const featuredDevlogs = featured ? await countProjectPosts(featured.id) : 0

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: settings.authorName,
    url: serverUrl,
    jobTitle: 'Game developer',
    sameAs: (settings.socials ?? []).map((s) => s.url),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(person) }} />

      {/* Hero */}
      <section className="wrap grid items-center gap-12 py-14 md:py-24 lg:grid-cols-[minmax(0,640px)_1fr] lg:gap-[72px]">
        <div>
          {home.eyebrow && <p className="eyebrow">{home.eyebrow}</p>}
          <h1 className="h-display mt-7">
            {parseHighlight(home.title || settings.siteName).map((part, i) =>
              part.highlight ? (
                <span key={i} className="text-accent-text dark:text-accent">
                  {part.text}
                </span>
              ) : (
                part.text
              ),
            )}
          </h1>
          {home.intro && <p className="mt-7 max-w-[560px]">{home.intro}</p>}
          <div className="mt-7 flex flex-wrap gap-3.5">
            <ButtonLink href="/blog">Read the latest posts</ButtonLink>
            <ButtonLink href="/projects" kind="ghost">
              Browse the games
            </ButtonLink>
          </div>
          <a
            href="/rss.xml"
            className="mt-7 inline-flex items-center gap-2 font-mono text-[13px] text-muted transition-colors hover:text-ink"
          >
            <Icon name="rss" size={14} />
            or follow along via RSS
          </a>
        </div>

        <figure className="mx-auto w-full max-w-[428px] rounded-[28px] bg-cream p-3.5 lg:mr-0">
          <Image
            src="/mascot.png"
            alt={`Illustrated portrait of ${settings.authorName}`}
            width={800}
            height={800}
            priority
            sizes="(min-width: 480px) 400px, 90vw"
            className="aspect-square w-full rounded-2xl object-cover"
          />
          {home.portraitCaption && (
            <figcaption className="pt-3 text-center font-mono text-xs leading-6 font-semibold text-[#6e5a3e]">
              {home.portraitCaption}
            </figcaption>
          )}
        </figure>
      </section>

      {/* Latest posts */}
      {latest.docs.length > 0 && (
        <section className="wrap pb-16 md:pb-24" aria-labelledby="latest-heading">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Latest posts</p>
              <h2 id="latest-heading" className="h-section mt-3">
                Latest writing
              </h2>
            </div>
            <ArrowLink href="/blog">All posts</ArrowLink>
          </div>
          <PostGrid posts={latest.docs} />
        </section>
      )}

      <AdPlacement place="home" className="wrap" />

      {/* Featured project */}
      {featured && (
        <section className="wrap pb-16 md:pb-24" aria-labelledby="featured-heading">
          <article className="grid overflow-hidden rounded-[20px] border border-line bg-card lg:grid-cols-[minmax(0,560px)_1fr]">
            <div className="relative aspect-[16/10] bg-elevated lg:aspect-auto lg:min-h-[423px]">
              <MediaImage
                media={featured.cover}
                alt=""
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
              />
            </div>
            <div className="flex flex-col justify-center gap-5 p-6 md:px-12 md:py-11">
              <div className="flex flex-wrap items-center gap-3">
                <Chip tone="red">Featured project</Chip>
                <p className="meta uppercase">
                  {[projectStatus[featured.stage].label, featured.engine]
                    .filter(Boolean)
                    .join(' — ')}
                </p>
              </div>
              <h2 id="featured-heading" className="h-section">
                {featured.title}
              </h2>
              <p>{featured.blurb}</p>
              <dl className="flex flex-wrap gap-x-12 gap-y-4">
                {featuredDevlogs > 0 && (
                  <Fact value={String(featuredDevlogs)} label="Devlogs" />
                )}
                {featured.facts?.map((fact) => (
                  <Fact key={fact.id ?? fact.label} value={fact.value} label={fact.label} />
                ))}
                {!featured.facts?.length && featured.platforms?.length ? (
                  <Fact value={projectFacts({ platforms: featured.platforms })} label="Platforms" />
                ) : null}
              </dl>
              <div className="flex flex-wrap gap-3.5">
                <ButtonLink href={`/projects/${featured.slug}#devlogs`}>Follow the devlogs</ButtonLink>
                <ButtonLink href={`/projects/${featured.slug}`} kind="ghost">
                  Project page
                </ButtonLink>
              </div>
            </div>
          </article>
        </section>
      )}

      {/* Topics */}
      {(categories.length > 0 || tags.length > 0) && (
        <section className="wrap pb-16 md:pb-24" aria-labelledby="topics-heading">
          <h2 id="topics-heading" className="h-section">
            Browse by topic
          </h2>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {categories.map((c) => (
              <li key={`c-${c.id}`}>
                <Chip href={`/blog/category/${c.slug}`}>{c.name}</Chip>
              </li>
            ))}
            {tags.map((t) => (
              <li key={`t-${t.id}`}>
                <Chip href={`/blog/tag/${t.slug}`}>{t.name}</Chip>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Newsletter — always red, in both themes */}
      <section className="wrap pb-20 md:pb-28" aria-labelledby="newsletter-heading">
        <div className="flex flex-col gap-8 rounded-3xl bg-[#d63642] p-8 md:p-14 lg:flex-row lg:items-center lg:justify-between lg:px-16">
          <div className="max-w-[560px]">
            <p className="font-mono text-xs leading-6 font-bold tracking-[0.2em] text-[#5c0f17] uppercase">
              Newsletter
            </p>
            <h2
              id="newsletter-heading"
              className="mt-3.5 font-display text-[clamp(1.5rem,1.2rem+1.4vw,2rem)] leading-tight font-bold text-[#fff6ea]"
            >
              New posts, straight to your inbox
            </h2>
            <p className="mt-3.5 text-[15px] leading-6 text-[#fff6ea]">
              One email when a post goes live. No spam, unsubscribe anytime.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </>
  )
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col-reverse gap-1">
      <dt className="label-caps">{label}</dt>
      <dd className="font-sans text-xl leading-6 font-bold text-ink">{value}</dd>
    </div>
  )
}

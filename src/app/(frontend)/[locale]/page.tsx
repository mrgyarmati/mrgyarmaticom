import type { Metadata } from 'next'

import { AdPlacement } from '@/components/Ads'
import { PostGrid, projectFacts } from '@/components/cards'
import { Icon } from '@/components/Icons'
import { Mascot } from '@/components/Mascot'
import { MediaImage } from '@/components/MediaImage'
import { NewsletterForm } from '@/components/NewsletterForm'
import { ArrowLink, ButtonLink, Chip } from '@/components/ui'
import { htmlLang, localePath, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { parseHighlight, populated } from '@/lib/content'
import { serverUrl } from '@/lib/preview'
import { countProjectPosts, getCategories, getPosts, getSiteSettings, getTags } from '@/lib/queries'
import { absoluteUrl, jsonLd, pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const settings = await getSiteSettings(locale)
  const title = `${settings.siteName} — ${settings.tagline || settings.authorName}`
  const metadata = pageMetadata({ locale, title, description: settings.description, path: '/' })
  // The layout's title template would add the site name a second time.
  return { ...metadata, title: { absolute: title } }
}

export default async function HomePage({ params }: Props) {
  const locale = toLocale((await params).locale)
  const dict = getDictionary(locale)
  const to = (path: string) => localePath(locale, path)

  const [settings, latest, categories, tags] = await Promise.all([
    getSiteSettings(locale),
    getPosts(locale, { limit: 3 }),
    getCategories(locale),
    getTags(locale),
  ])
  const home = settings.home ?? {}
  const featured = populated(home.featuredProject)
  const featuredDevlogs = featured ? await countProjectPosts(featured.id) : 0

  // Who is behind the site, for search engines and AI tools: the person, the brand and the site.
  const sameAs = (settings.socials ?? []).map((s) => s.url)
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${serverUrl}/#person`,
        name: settings.authorName,
        url: serverUrl,
        image: absoluteUrl('/avatar.png'),
        jobTitle: dict.home.jobTitle,
        sameAs,
      },
      {
        '@type': 'Organization',
        '@id': `${serverUrl}/#organization`,
        name: settings.siteName,
        url: serverUrl,
        logo: absoluteUrl('/mrgyarmati-mascot-transparent.png'),
        founder: { '@id': `${serverUrl}/#person` },
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${serverUrl}/#website`,
        name: settings.siteName,
        url: absoluteUrl(localePath(locale, '/')),
        description: settings.description ?? undefined,
        inLanguage: htmlLang[locale],
        publisher: { '@id': `${serverUrl}/#organization` },
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />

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
          {home.intro && <p className="mt-7 max-w-[560px] whitespace-pre-line">{home.intro}</p>}
          <div className="mt-7 flex flex-wrap gap-3.5">
            <ButtonLink href={to('/blog')}>{dict.home.readPosts}</ButtonLink>
            <ButtonLink href={to('/projects')} kind="ghost">
              {dict.home.browseGames}
            </ButtonLink>
          </div>
          <a
            href={to('/rss.xml')}
            className="mt-7 inline-flex items-center gap-2 font-sans text-[13px] text-muted transition-colors hover:text-ink"
          >
            <Icon name="rss" size={14} />
            {dict.home.followRss}
          </a>
        </div>

        <Mascot
          alt={dict.home.portraitAlt(settings.authorName)}
          caption={home.portraitCaption}
          sizes="(min-width: 480px) 400px, 90vw"
          className="mx-auto w-full max-w-[428px] lg:mr-0"
        />
      </section>

      {/* Latest posts */}
      {latest.docs.length > 0 && (
        <section className="wrap pb-16 md:pb-24" aria-labelledby="latest-heading">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{dict.home.latestEyebrow}</p>
              <h2 id="latest-heading" className="h-section mt-3">
                {dict.home.latestTitle}
              </h2>
            </div>
            <ArrowLink href={to('/blog')}>{dict.home.allPosts}</ArrowLink>
          </div>
          <PostGrid posts={latest.docs} locale={locale} />
        </section>
      )}

      <AdPlacement place="home" className="wrap" locale={locale} />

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
                <Chip tone="red">{dict.home.featuredProject}</Chip>
                <p className="meta uppercase">
                  {[dict.projects.stage[featured.stage], featured.engine]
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
                  <Fact value={String(featuredDevlogs)} label={dict.home.devlogs} />
                )}
                {featured.facts?.map((fact) => (
                  <Fact key={fact.id ?? fact.label} value={fact.value} label={fact.label} />
                ))}
                {!featured.facts?.length && featured.platforms?.length ? (
                  <Fact
                    value={projectFacts({ platforms: featured.platforms })}
                    label={dict.home.platforms}
                  />
                ) : null}
              </dl>
              <div className="flex flex-wrap gap-3.5">
                <ButtonLink href={`${to(`/projects/${featured.slug}`)}#devlogs`}>
                  {dict.home.followDevlogs}
                </ButtonLink>
                <ButtonLink href={to(`/projects/${featured.slug}`)} kind="ghost">
                  {dict.home.projectPage}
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
            {dict.home.topics}
          </h2>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {categories.map((c) => (
              <li key={`c-${c.id}`}>
                <Chip href={to(`/blog/category/${c.slug}`)}>{c.name}</Chip>
              </li>
            ))}
            {tags.map((t) => (
              <li key={`t-${t.id}`}>
                <Chip href={to(`/blog/tag/${t.slug}`)}>{t.name}</Chip>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Newsletter — always red, in both themes */}
      <section className="wrap pb-20 md:pb-28" aria-labelledby="newsletter-heading">
        <div className="flex flex-col gap-8 rounded-3xl bg-[#d63642] p-8 md:p-14 lg:flex-row lg:items-center lg:justify-between lg:px-16">
          <div className="max-w-[560px]">
            <p className="font-sans text-xs leading-6 font-bold tracking-[0.2em] text-navy/80 uppercase">
              {dict.newsletter.eyebrow}
            </p>
            <h2
              id="newsletter-heading"
              className="mt-3.5 font-display text-[clamp(1.75rem,1.3rem+1.8vw,2.375rem)] leading-none font-bold tracking-wide uppercase text-[#f1faee]"
            >
              {dict.newsletter.title}
            </h2>
            <p className="mt-3.5 text-[15px] leading-6 text-[#f1faee]">{dict.newsletter.intro}</p>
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

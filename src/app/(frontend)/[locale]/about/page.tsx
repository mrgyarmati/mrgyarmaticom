import type { Metadata } from 'next'

import { Mascot } from '@/components/Mascot'
import { mediaSrc } from '@/components/MediaImage'
import { RichText } from '@/components/RichText'
import { socialLabels } from '@/components/SiteChrome'
import { ButtonLink, Chip, SmartLink } from '@/components/ui'
import { toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { siteDefaults } from '@/i18n/site-defaults'
import { populated } from '@/lib/content'
import { serverUrl } from '@/lib/preview'
import { getSiteSettings } from '@/lib/queries'
import { jsonLd, pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const dict = getDictionary(locale).about
  return pageMetadata({
    locale,
    title: dict.metaTitle,
    description: dict.metaDescription,
    path: '/about',
  })
}

export default async function AboutPage({ params }: Props) {
  const locale = toLocale((await params).locale)
  const dict = getDictionary(locale).about
  const settings = await getSiteSettings(locale)
  const about = settings.about ?? {}
  const cv = populated(about.cv)
  const socials = settings.socials ?? []

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: settings.authorName,
    url: serverUrl,
    jobTitle: getDictionary(locale).home.jobTitle,
    email: settings.email ? `mailto:${settings.email}` : undefined,
    sameAs: socials.map((s) => s.url),
  }

  return (
    <div className="wrap grid gap-12 py-14 md:py-20 lg:grid-cols-[minmax(0,640px)_1fr] lg:gap-[72px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(person) }} />

      <div>
        <p className="eyebrow">{dict.eyebrow}</p>
        <h1 className="h-display mt-4">{about.heading || settings.authorName}</h1>

        <div className="mt-8">
          {about.bio ? (
            <RichText data={about.bio} locale={locale} />
          ) : (
            <div className="prose">
              {siteDefaults[locale].about.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          )}
        </div>

        {about.skills && about.skills.length > 0 && (
          <section className="mt-12" aria-labelledby="skills-heading">
            <h2 id="skills-heading" className="h-section">
              {dict.skills}
            </h2>
            <dl className="mt-6 space-y-5">
              {about.skills.map((group) => (
                <div key={group.id ?? group.group}>
                  <dt className="label-caps">{group.group}</dt>
                  <dd className="mt-2.5 flex flex-wrap gap-2.5">
                    {group.items?.map((item) => (
                      <Chip key={item}>{item}</Chip>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <div className="mt-12 flex flex-wrap gap-3.5">
          {settings.email && (
            <ButtonLink href={`mailto:${settings.email}`}>{dict.sayHello}</ButtonLink>
          )}
          {cv?.url && (
            <a
              href={mediaSrc(cv.url)}
              download
              className="inline-flex h-[50px] items-center justify-center rounded-xl border border-line-strong px-6 font-sans text-sm font-bold text-ink transition-colors hover:bg-elevated"
            >
              {dict.cv}
            </a>
          )}
        </div>
      </div>

      <aside className="lg:justify-self-end">
        {/* Stays in view while the text scrolls, like the contents list on a post (desktop only). */}
        <div className="lg:sticky lg:top-24">
          <Mascot
            alt={getDictionary(locale).home.portraitAlt(settings.authorName)}
            sizes="320px"
            className="mx-auto w-full max-w-[340px]"
          />
          {socials.length > 0 && (
            <div className="mx-auto mt-8 max-w-[340px]">
              <h2 className="label-caps">{dict.elsewhere}</h2>
              <ul className="mt-3 space-y-2.5 font-sans text-[15px]">
                {socials.map(({ platform, url }) => (
                  <li key={url}>
                    <SmartLink
                      href={url}
                      className="text-secondary transition-colors hover:text-ink"
                    >
                      {socialLabels[platform] ?? platform}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}

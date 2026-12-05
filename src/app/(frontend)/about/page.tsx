import type { Metadata } from 'next'

import Image from 'next/image'

import { mediaSrc } from '@/components/MediaImage'
import { RichText } from '@/components/RichText'
import { ButtonLink, Chip, SmartLink } from '@/components/ui'
import { populated } from '@/lib/content'
import { serverUrl } from '@/lib/preview'
import { getSiteSettings } from '@/lib/queries'
import { jsonLd, pageMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return pageMetadata({
    title: 'About',
    description: `About ${settings.authorName} — ${settings.description ?? ''}`.trim(),
    path: '/about',
  })
}

export default async function AboutPage() {
  const settings = await getSiteSettings()
  const about = settings.about ?? {}
  const cv = populated(about.cv)
  const socials = settings.socials ?? []

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: settings.authorName,
    url: serverUrl,
    jobTitle: 'Game developer',
    email: settings.email ? `mailto:${settings.email}` : undefined,
    sameAs: socials.map((s) => s.url),
  }

  return (
    <div className="wrap grid gap-12 py-14 md:py-20 lg:grid-cols-[minmax(0,640px)_1fr] lg:gap-[72px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(person) }} />

      <div>
        <p className="eyebrow">About</p>
        <h1 className="h-display mt-4">{about.heading || settings.authorName}</h1>

        <div className="mt-8">
          {about.bio ? (
            <RichText data={about.bio} />
          ) : (
            <p>{settings.description}</p>
          )}
        </div>

        {about.skills && about.skills.length > 0 && (
          <section className="mt-12" aria-labelledby="skills-heading">
            <h2 id="skills-heading" className="h-section">
              What I work with
            </h2>
            <dl className="mt-6 space-y-5">
              {about.skills.map((group) => (
                <div key={group.id ?? group.group}>
                  <dt className="label-caps">{group.group}</dt>
                  <dd className="mt-2.5 flex flex-wrap gap-2.5">
                    {group.items?.map((item) => <Chip key={item}>{item}</Chip>)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <div className="mt-12 flex flex-wrap gap-3.5">
          {settings.email && <ButtonLink href={`mailto:${settings.email}`}>Say hello</ButtonLink>}
          {cv?.url && (
            <a href={mediaSrc(cv.url)} download className="inline-flex h-[50px] items-center justify-center rounded-xl border border-line-strong px-6 font-mono text-sm font-bold text-ink transition-colors hover:bg-elevated">
              Download CV (PDF)
            </a>
          )}
        </div>
      </div>

      <aside className="lg:justify-self-end">
        <figure className="mx-auto w-full max-w-[340px] rounded-[28px] bg-cream p-3.5">
          <Image
            src="/mascot.png"
            alt={`Illustrated portrait of ${settings.authorName}`}
            width={800}
            height={800}
            priority
            sizes="320px"
            className="aspect-square w-full rounded-2xl object-cover"
          />
        </figure>
        {socials.length > 0 && (
          <div className="mx-auto mt-8 max-w-[340px]">
            <h2 className="label-caps">Elsewhere</h2>
            <ul className="mt-3 space-y-2.5 font-sans text-[15px]">
              {socials.map(({ platform, url }) => (
                <li key={url}>
                  <SmartLink
                    href={url}
                    className="text-secondary capitalize transition-colors hover:text-ink"
                  >
                    {platform === 'itch' ? 'itch.io' : platform === 'youtube' ? 'YouTube' : platform === 'github' ? 'GitHub' : platform}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  )
}

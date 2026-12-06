import type { Metadata } from 'next'

import Link from 'next/link'

import { PostGrid, projectFacts, stageTone, StoreLinks } from '@/components/cards'
import { ClickToLoad } from '@/components/blocks/ClickToLoad'
import { Gallery, type GalleryItem } from '@/components/blocks/Gallery'
import { MediaImage, mediaSrc } from '@/components/MediaImage'
import { RichText } from '@/components/RichText'
import { Chip } from '@/components/ui'
import { localePath, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { populated, youtubeId } from '@/lib/content'
import {
  localizedPaths,
  redirectOrNotFound,
  slugParams,
  getPosts,
  getProjectBySlug,
} from '@/lib/queries'
import { pageMetadata, socialImage } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return slugParams('projects', params.locale)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const project = await getProjectBySlug(locale, slug)
  if (!project) return {}
  return pageMetadata({
    locale,
    title: project.seo?.title || project.title,
    description: project.seo?.description || project.blurb,
    path: await localizedPaths('projects', project, '/projects'),
    image: socialImage(project.seo?.image) ?? socialImage(project.cover),
  })
}

export default async function ProjectPage({ params }: Props) {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const dict = getDictionary(locale).projects
  const project = await getProjectBySlug(locale, slug)
  if (!project) return redirectOrNotFound('projects', locale, slug, '/projects')

  const devlogs = await getPosts(locale, {
    limit: 60,
    where: { project: { equals: project.id } },
  })
  const facts = projectFacts(project)
  const trailer = youtubeId(project.trailerUrl)
  // The trailer's preview is the project's own cover image, never a YouTube thumbnail.
  const cover = populated(project.cover)

  const screenshots: GalleryItem[] = []
  for (const shot of project.screenshots ?? []) {
    const media = populated(shot)
    if (!media?.url) continue
    screenshots.push({
      src: mediaSrc(media.url),
      alt: media.alt,
      caption: media.caption,
      width: media.width ?? 1600,
      height: media.height ?? 900,
    })
  }

  return (
    <article>
      <header className="wrap pt-12 md:pt-16">
        <nav aria-label={getDictionary(locale).post.breadcrumb} className="label-caps">
          <Link href={localePath(locale, '/projects')} className="hover:text-ink">
            {dict.eyebrow}
          </Link>
        </nav>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Chip tone={stageTone[project.stage]}>{dict.stage[project.stage]}</Chip>
          {facts && <p className="meta uppercase">{facts}</p>}
        </div>
        <h1 className="h-display mt-5">{project.title}</h1>
        <p className="mt-4 max-w-[620px]">{project.blurb}</p>
        <div className="mt-6">
          <StoreLinks links={project.links} />
        </div>
      </header>

      <div className="wrap pt-10">
        {trailer ? (
          <ClickToLoad
            kind="youtube"
            src={`https://www.youtube-nocookie.com/embed/${trailer}`}
            title={dict.trailer(project.title)}
            poster={cover?.url ? { src: mediaSrc(cover.url), alt: cover.alt } : null}
            className="rounded-[20px]"
          />
        ) : (
          populated(project.cover) && (
            <MediaImage
              media={project.cover}
              priority
              sizes="(min-width: 1264px) 1200px, 100vw"
              className="max-h-[560px] w-full rounded-[20px] border border-line object-cover"
            />
          )
        )}
      </div>

      {project.description && (
        <div className="wrap pt-12">
          <div className="max-w-[640px]">
            <RichText data={project.description} locale={locale} />
          </div>
        </div>
      )}

      {screenshots.length > 0 && (
        <section className="wrap pt-14" aria-labelledby="screenshots-heading">
          <h2 id="screenshots-heading" className="h-section mb-8">
            {dict.screenshots}
          </h2>
          <Gallery items={screenshots} />
        </section>
      )}

      <section
        id="devlogs"
        className="wrap scroll-mt-24 pt-14 pb-20 md:pb-28"
        aria-labelledby="devlogs-heading"
      >
        <h2 id="devlogs-heading" className="h-section mb-8">
          {dict.devlogs}
        </h2>
        {devlogs.docs.length > 0 ? (
          <PostGrid posts={devlogs.docs} locale={locale} />
        ) : (
          <p className="rounded-2xl border border-line bg-card p-10 text-center text-secondary">
            {dict.noDevlogs}
          </p>
        )}
      </section>
    </article>
  )
}

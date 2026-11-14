import type { Metadata } from 'next'

import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PostGrid, projectFacts, projectStatus, StoreLinks } from '@/components/cards'
import { Gallery, type GalleryItem } from '@/components/blocks/Gallery'
import { MediaImage, mediaSrc } from '@/components/MediaImage'
import { RichText } from '@/components/RichText'
import { Chip } from '@/components/ui'
import { populated, youtubeId } from '@/lib/content'
import { getAllSlugs, getPosts, getProjectBySlug } from '@/lib/queries'
import { pageMetadata, socialImage } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getAllSlugs('projects')).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) return {}
  return pageMetadata({
    title: project.seo?.title || project.title,
    description: project.seo?.description || project.blurb,
    path: `/projects/${project.slug}`,
    image: socialImage(project.seo?.image) ?? socialImage(project.cover),
  })
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) notFound()

  const devlogs = await getPosts({ limit: 60, where: { project: { equals: project.id } } })
  const status = projectStatus[project.stage]
  const facts = projectFacts(project)
  const trailer = youtubeId(project.trailerUrl)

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
        <nav aria-label="Breadcrumb" className="label-caps">
          <Link href="/projects" className="hover:text-ink">
            Projects
          </Link>
        </nav>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Chip tone={status.tone}>{status.label}</Chip>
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
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${trailer}`}
            title={`${project.title} trailer`}
            loading="lazy"
            className="aspect-video w-full rounded-[20px] border border-line bg-code-bg"
            allow="fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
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
            <RichText data={project.description} />
          </div>
        </div>
      )}

      {screenshots.length > 0 && (
        <section className="wrap pt-14" aria-labelledby="screenshots-heading">
          <h2 id="screenshots-heading" className="h-section mb-8">
            Screenshots
          </h2>
          <Gallery items={screenshots} />
        </section>
      )}

      <section id="devlogs" className="wrap scroll-mt-24 pt-14 pb-20 md:pb-28" aria-labelledby="devlogs-heading">
        <h2 id="devlogs-heading" className="h-section mb-8">
          Devlogs
        </h2>
        {devlogs.docs.length > 0 ? (
          <PostGrid posts={devlogs.docs} />
        ) : (
          <p className="rounded-2xl border border-line bg-card p-10 text-center text-secondary">
            No devlogs for this one yet.
          </p>
        )}
      </section>
    </article>
  )
}

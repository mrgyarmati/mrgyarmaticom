import type { Metadata } from 'next'

import { ProjectCard } from '@/components/cards'
import { PageHeader } from '@/components/ui'
import { toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { countProjectPosts, getProjects } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const dict = getDictionary(locale).projects
  return pageMetadata({ locale, title: dict.metaTitle, description: dict.intro, path: '/projects' })
}

export default async function ProjectsPage({ params }: Props) {
  const locale = toLocale((await params).locale)
  const dict = getDictionary(locale).projects
  const projects = await getProjects(locale)
  const counts = await Promise.all(projects.map((p) => countProjectPosts(p.id)))
  const inProgress = projects.filter((p) => p.stage === 'in-development').length

  return (
    <>
      <PageHeader
        eyebrow={dict.eyebrow}
        title={inProgress === 1 ? dict.titleOne : dict.titleMany}
        intro={dict.intro}
      />
      <div className="wrap space-y-7 pb-20 md:pb-28">
        {projects.length === 0 && (
          <p className="rounded-2xl border border-line bg-card p-10 text-center text-secondary">
            {dict.empty}
          </p>
        )}
        {projects.map((project, i) => (
          <ProjectCard key={project.id} project={project} devlogCount={counts[i]} locale={locale} />
        ))}
      </div>
    </>
  )
}

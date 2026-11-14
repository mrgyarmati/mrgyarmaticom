import { ProjectCard } from '@/components/cards'
import { PageHeader } from '@/components/ui'
import { countProjectPosts, getProjects } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

const intro = 'Every project gets its own devlog series. This is the shelf.'

export const metadata = pageMetadata({ title: 'Projects', description: intro, path: '/projects' })

export default async function ProjectsPage() {
  const projects = await getProjects()
  const counts = await Promise.all(projects.map((p) => countProjectPosts(p.id)))
  const inProgress = projects.filter((p) => p.stage === 'in-development').length

  return (
    <>
      <PageHeader
        eyebrow="Projects"
        title={
          inProgress === 1
            ? "Games I've made, and one I'm still making"
            : "Games I've made, and the ones I'm still making"
        }
        intro={intro}
      />
      <div className="wrap space-y-7 pb-20 md:pb-28">
        {projects.length === 0 && (
          <p className="rounded-2xl border border-line bg-card p-10 text-center text-secondary">
            The shelf is empty for now.
          </p>
        )}
        {projects.map((project, i) => (
          <ProjectCard key={project.id} project={project} devlogCount={counts[i]} />
        ))}
      </div>
    </>
  )
}

import Section from '@/components/ui/Section'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Icon from '@/components/ui/Icon'
import ProjectCard from '@/components/ui/ProjectCard'
import { toCardProject, type Repo } from '@/lib/types'

export default function Featured({ projects }: { projects: Repo[] | null }) {
  return (
    <Section
      glow="left"
      kicker="03 — Showcase"
      title="Featured Repositories"
      subtitle="Top open-source projects driving utility, research, and infrastructure."
      aside={
        <Button href="/projects" variant="ghost">
          EXPLORE ALL REPOS <Icon name="arrow-right" />
        </Button>
      }
    >
      {projects === null ? (
        <div className="grid gap-4 md:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map(i => (
            <Card key={i} data-testid="skeleton" className="h-[260px] animate-pulse p-6 motion-reduce:animate-none">
              <div className="h-5 w-16 rounded bg-line" />
              <div className="mt-6 h-6 w-2/3 rounded bg-line" />
              <div className="mt-3 h-4 w-full rounded bg-line" />
              <div className="mt-2 h-4 w-4/5 rounded bg-line" />
            </Card>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <Card className="grid place-items-center px-6 py-16 text-center">
          <Button href="/submit" variant="orange">
            Submit a Project <Icon name="arrow-right" />
          </Button>
        </Card>
      ) : (
        <ul className="jk-stagger grid gap-4 md:grid-cols-3">
          {projects.slice(0, 3).map(p => (
            <li key={p.id} className="min-w-0">
              <ProjectCard project={toCardProject(p)} linkLabel="View" />
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}

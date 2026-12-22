import Section from '@/components/ui/Section'
import StatusBadge, { type Status } from '@/components/ui/StatusBadge'

const STEPS: { stage: string; n: string; title: string; body: string; status: Status; pct: string }[] = [
  { stage: 'STAGE 1.0', n: '01', title: 'Register Repository', body: 'Submit your GitHub repository. We welcome developer packages, local data integrations, and regional telemedicine or monitoring utilities.', status: 'submitted', pct: '33%' },
  { stage: 'STAGE 2.0', n: '02', title: 'Community Audit', body: 'The JKOSI tech council reviews your code quality, dependency health, license correctness, and setup documentation to ensure ease of setup.', status: 'in review', pct: '66%' },
  { stage: 'STAGE 3.0', n: '03', title: 'Gallery Promotion', body: 'Once approved, your project goes live in the public directory with featured badges, inviting feedback, issues, and code updates from global contributors.', status: 'live', pct: '100%' },
]

export default function Workflow() {
  return (
    <Section
      kicker="02 — The Lifecycle"
      title="Submission Workflow"
      subtitle="Our structured approval lifecycle ensures every open-source project adheres to strict community code quality guidelines."
    >
      <ol className="grid overflow-hidden rounded-[18px] border border-line md:grid-cols-3">
        {STEPS.map(s => (
          <li key={s.n} className="relative border-b border-line bg-card p-7 last:border-b-0 md:border-r md:border-b-0 md:p-[30px] md:last:border-r-0">
            <span aria-hidden="true" className="absolute top-3.5 right-6 font-display text-[64px] leading-none font-bold tracking-[-0.05em] text-[#161616] [-webkit-text-stroke:1px_#2a2a2a]">
              {s.n}
            </span>
            <p className="relative font-mono text-xs text-accent">{s.stage}</p>
            <h3 className="relative mt-3.5 font-display text-[22px] font-semibold tracking-[-0.03em] text-fg">{s.title}</h3>
            <p className="relative mt-2 text-[14.5px] leading-relaxed text-muted">{s.body}</p>
            <StatusBadge status={s.status} className="mt-[22px]" />
            <div aria-hidden="true" className="mt-[26px] h-0.5 overflow-hidden rounded-sm bg-line">
              <i className="jk-grow block h-full bg-gradient-to-r from-accent to-accent-soft" style={{ width: s.pct }} />
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}

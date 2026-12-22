import Section from '@/components/ui/Section'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import CountUp from '@/components/ui/CountUp'
import Icon from '@/components/ui/Icon'
import MemberCard from '@/components/ui/MemberCard'
import type { Member } from '@/lib/members'

export interface CommunityCounts {
  projects: number | null
  members: number
  volunteers: number
  mentors: number
}

export default function Community({ members, counts }: { members: Member[]; counts: CommunityCounts }) {
  const stats: [string, number | null][] = [
    ['Projects', counts.projects],
    ['Members', counts.members],
    ['Volunteers', counts.volunteers],
    ['Mentors', counts.mentors],
  ]
  return (
    <Section
      glow="right"
      kicker="04 — Community"
      title="Meet the Community"
      subtitle="Join these experts and contributors building our regional ecosystem."
      aside={
        <Button href="/join" variant="ghost">
          Join Us <Icon name="arrow-right" />
        </Button>
      }
    >
      <dl className="mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse bg-card p-6 md:p-8">
            <dt className="mt-2 text-sm text-muted">{label}</dt>
            <dd className="font-display text-[40px] leading-none font-bold tracking-[-0.04em] text-fg tabular-nums md:text-[56px]">
              {value === null ? '–' : <CountUp value={value} />}
            </dd>
          </div>
        ))}
      </dl>
      {members.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <p className="font-display text-xl font-semibold text-fg">No Public Members Listed Yet</p>
        </Card>
      ) : (
        <ul className="jk-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.slice(0, 6).map(m => (
            <li key={m.id} className="min-w-0">
              <MemberCard member={m} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}

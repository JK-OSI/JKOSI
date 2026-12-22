import Link from 'next/link'
import Section from '@/components/ui/Section'
import Card, { cardClass } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Icon, { type IconName } from '@/components/ui/Icon'

const PILLARS: [string, string][] = [['100%', 'Open Source'], ['Permissive', 'Licensing'], ['2-Step', 'Code Audit'], ['Zero', 'Secrets Leak']]

const ROLES: { icon: IconName; title: string; body: string; cta: string; href: string }[] = [
  { icon: 'code', title: 'As a Developer', body: 'Contribute to regional libraries, build local utilities, or submit your own open-source initiative.', cta: 'Start Coding', href: '/submit' },
  { icon: 'brush', title: 'As a Designer', body: 'Improve the accessibility, user interfaces, and local language localization of regional digital portals.', cta: 'Improve UX', href: '/join' },
  { icon: 'school', title: 'As a Mentor', body: 'Share your technical expertise with local students, run workshops, and help review community submissions.', cta: 'Become a Mentor', href: '/join' },
]

export default function Ecosystem() {
  return (
    <Section
      glow="right"
      kicker="01 — The Initiative"
      title="Community Ecosystem"
      subtitle="Fostering local tech capacity through global standards. Discover how we collaborate across the region."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-7 md:p-9">
          <p className="font-mono text-[11px] text-accent">Our mission</p>
          <h3 className="mt-3.5 font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.03em] text-fg md:text-[34px]">
            Driving Regional Innovation Through Open Collaboration
          </h3>
          <p className="mt-3.5 max-w-[440px] text-base leading-relaxed text-muted">
            We provide the resources, mentorship, and platform necessary for regional builders to showcase their craft. By bridging the gap between local ideas and global execution, we develop software that addresses the unique challenges of Jammu &amp; Kashmir.
          </p>
          <div className="relative z-10 mt-7">
            <Button href="/about" variant="ghost">
              Learn about our mission <Icon name="arrow-right" />
            </Button>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -right-[120px] -bottom-[160px] size-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,106,43,.22),transparent_65%)]" />
        </Card>
        <Card className="flex flex-col p-5 sm:p-7">
          <div className="flex justify-between font-mono text-xs">
            <h3 className="text-accent">Ecosystem Pillars</h3>
            <span className="text-ok">VERIFIED STANDARDS</span>
          </div>
          <dl className="mt-5 grid flex-1 grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line bg-line">
            {PILLARS.map(([value, label], i) => (
              <div key={label} className="flex min-w-0 flex-col-reverse justify-end bg-[#090909] p-3 sm:p-5 md:p-6">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className={`font-display text-[20px] font-bold tracking-[-0.04em] sm:text-[26px] md:text-[32px] ${i === 0 ? 'text-accent' : 'text-fg'}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
      <div className="jk-stagger mt-4 grid gap-4 md:grid-cols-3">
        {ROLES.map(r => (
          <Link key={r.title} href={r.href} className={cardClass(true, 'group flex flex-col p-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent')}>
            <span aria-hidden="true" className="mb-[18px] grid size-11 place-items-center rounded-xl border border-line-strong bg-[#141414] text-lg text-accent">
              <Icon name={r.icon} />
            </span>
            <h3 className="font-display text-xl font-semibold tracking-[-0.03em] text-fg">{r.title}</h3>
            <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{r.body}</p>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-[22px] text-sm font-semibold text-fg">
              {r.cta} <Icon name="arrow-right" className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
            </span>
          </Link>
        ))}
      </div>
    </Section>
  )
}

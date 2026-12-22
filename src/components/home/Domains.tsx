import Section from '@/components/ui/Section'
import Card from '@/components/ui/Card'

const LANGS: [string, string][] = [
  ['Rust', '#dea584'], ['Python', '#3572A5'], ['Go', '#00ADD8'], ['TypeScript', '#3178c6'],
  ['C++', '#f34b7d'], ['Flutter', '#02569B'], ['Solidity', '#AA6746'],
]
const LADDER: [string, string][] = [
  ['CLI tool', '38%'], ['Utility package', '56%'], ['Full-stack app', '76%'], ['ML framework · edge firmware', '100%'],
]
const USES = ['translation tools', 'dataset indexes', 'transit apps', 'blockchain trackers', 'developer toolkits']

function Tile({ n, title, body, children, foot }: { n: string; title: string; body: string; children: React.ReactNode; foot: [string, string] }) {
  return (
    <Card interactive className="flex flex-col p-7">
      <span className="font-mono text-[11px] text-accent">{n}</span>
      <h3 className="mt-3 font-display text-2xl leading-tight font-semibold tracking-[-0.03em] text-fg">{title}</h3>
      <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{body}</p>
      <div className="mt-[22px] mb-[22px]">{children}</div>
      <p className="mt-auto flex gap-2 border-t border-line pt-[18px] font-mono text-[11px] text-muted [&>span+span]:before:mr-2 [&>span+span]:before:text-[#444] [&>span+span]:before:content-['·']">
        <span>{foot[0]}</span>
        <span>{foot[1]}</span>
      </p>
    </Card>
  )
}

export default function Domains() {
  return (
    <Section
      glow="left"
      kicker="00 — Focus Domains"
      title="Ecosystem Domains"
      subtitle={<>We catalog open-source repositories from Jammu &amp; Kashmir across all fields of technology—completely open to any language, stack, or scope.</>}
    >
      <div className="jk-stagger grid gap-4 md:grid-cols-3">
        <Tile
          n="01"
          title="Any Stack or Language"
          body="Whether your repository is built in Rust, Python, Go, TypeScript, C++, Flutter, or Solidity—our index is entirely language-agnostic."
          foot={['Multi-Language', 'All Ecosystems']}
        >
          <ul className="flex flex-wrap gap-2">
            {LANGS.map(([name, color]) => (
              <li key={name} className="flex items-center gap-1.5 rounded-[7px] border border-line-strong bg-[#090909] px-2.5 py-1 font-mono text-xs text-[#cfcfcf]">
                <i aria-hidden="true" className="size-2 rounded-full" style={{ background: color }} />
                {name}
              </li>
            ))}
          </ul>
        </Tile>
        <Tile
          n="02"
          title="Any Project Scope"
          body="From simple command-line tools and utility packages to full-stack applications, machine learning frameworks, and edge firmware."
          foot={['Libraries & CLIs', 'Full Architectures']}
        >
          <ul className="grid gap-[7px]">
            {LADDER.map(([label, w]) => (
              <li key={label} style={{ width: w }} className="truncate rounded-[7px] border border-l-2 border-line-strong border-l-accent bg-[#090909] px-2.5 py-[7px] font-mono text-xs text-[#d4d4d4]">
                {label}
              </li>
            ))}
          </ul>
        </Tile>
        <Tile
          n="03"
          title="Any Practical Utility"
          body="Regional translation tools, dataset indexes, transit apps, blockchain trackers, or developer toolkits—if it solves a problem, it has a home here."
          foot={['Public Utilities', 'DevTools']}
        >
          <ul className="flex flex-wrap gap-2">
            {USES.map((u, i) => (
              <li key={u} className={i % 2 ? 'rounded-full bg-accent-deep px-3 py-1.5 text-[13px] text-accent-soft' : 'rounded-full bg-[#141414] px-3 py-1.5 text-[13px] text-[#e5e5e5]'}>
                {u}
              </li>
            ))}
          </ul>
        </Tile>
      </div>
    </Section>
  )
}

import Section from '@/components/ui/Section'

const ROWS: [string, string, string][] = [
  ['Code Quality & CI', 'Automated syntax, formatting, and unit tests execute on every incoming Pull Request.', 'Mandatory Checks'],
  ['Documentation Audit', 'Review of contributing instructions, environmental setup guides, and readable code comments.', 'Community Ready'],
  ['License Compliance', 'Strict verification of OSI-approved open source licensing to ensure freedom of reuse.', 'Strict Validation'],
  ['Vulnerability Scanning', 'Automated software scanning checks for exposed API keys, memory safety bugs, and outdated packages.', 'Pre-approval Scan'],
]

const grid = 'md:grid md:grid-cols-[1.1fr_2.2fr_1fr_.7fr] md:items-center md:gap-7'

export default function Quality() {
  return (
    <Section
      kicker="05 — Quality"
      title="Community Quality Standards"
      subtitle="We maintain strict code health, dependency audit, and licensing guidelines to protect users and builders."
    >
      <table className="block w-full overflow-hidden rounded-[18px] border border-line text-left">
        <thead className="hidden md:block">
          <tr className={`${grid} bg-[#080808] px-7 py-3.5 font-mono text-[11px] text-dim`}>
            <th className="font-medium">Audit Dimension</th>
            <th className="font-medium">Methodology</th>
            <th className="font-medium">Requirement</th>
            <th className="text-right font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="block">
          {ROWS.map(([dim, method, req]) => (
            <tr key={dim} className={`${grid} block border-t border-line bg-card px-6 py-5 transition-colors first:border-t-0 hover:bg-[#101010] md:px-7 md:py-[22px] md:first:border-t`}>
              <th scope="row" className="block font-display text-base font-semibold text-fg">{dim}</th>
              <td className="mt-2 block text-sm leading-relaxed text-muted md:mt-0">{method}</td>
              <td className="mt-3 inline-block md:mt-0 md:block">
                <span className="rounded-md border border-line-strong px-2.5 py-1 font-mono text-xs text-[#d4d4d4]">{req}</span>
              </td>
              <td className="mt-3 ml-3 inline-block font-mono text-xs text-ok md:mt-0 md:ml-0 md:block md:text-right">✓ ACTIVE</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  )
}

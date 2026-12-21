import Kicker from '@/components/ui/Kicker'

const QA: [string, string][] = [
  ['Who can submit a project to JKOSI?', 'Anyone can submit! We prioritize projects built by developers in Jammu & Kashmir or projects that specifically solve regional challenges. The only hard requirement is that the project must be released under an OSI-approved open-source license.'],
  ['What happens after I submit my project?', "Your project enters our evaluation queue. A community council member will review your codebase, documentation, and security standards within 5-7 business days. You'll receive feedback or an approval notification via GitHub."],
  ['Is there mentorship available for beginners?', 'Yes! Our "Mentorship Program" pairs experienced developers with students and beginners. We also host monthly virtual office hours and workshops to help new contributors get started with their first pull requests.'],
  ['Do I need to be in J&K to contribute?', "While our primary focus is regional talent, we welcome contributors from all over the world. Many of our mentors and key contributors are J&K diaspora or global open-source enthusiasts who want to support the region's growth."],
]

export default function Faq() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-6 py-16 md:grid-cols-[1fr_1.4fr] md:gap-[60px] md:py-[120px]">
        <div>
          <Kicker>05 — Context</Kicker>
          <h2 className="mt-4 font-display text-[32px] leading-[1.05] font-bold tracking-[-0.04em] text-fg md:text-[44px]">Common Questions</h2>
          <p className="mt-3.5 leading-relaxed text-muted">Everything you need to know about joining the JKOSI movement.</p>
        </div>
        <div className="border-t border-line">
          {QA.map(([q, a], i) => (
            <details key={q} open={i === 0} className="group border-b border-line py-[22px]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-[17px] font-semibold tracking-[-0.01em] text-fg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden="true" className="text-[22px] font-normal text-dim transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
              </summary>
              <p className="mt-3 max-w-[600px] text-[15px] leading-[1.65] text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

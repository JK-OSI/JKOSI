import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";

const WHAT: [string, string, string][] = [
  ["1", "Vetted Repository Directory", "We host a community index of software projects originating in the region, sorted by domains like AI/NLP, Web, Mobile, IoT, Systems, and Blockchain."],
  ["2", "Peer Review Audits", "Submitted projects are reviewed by community members to ensure proper licensing (e.g. MIT, Apache), structural readme files, clean configuration, and zero committed secrets."],
];

const VALUES: [string, string][] = [
  ["Open Source First:", "All indexed projects must be public repositories with verified permissive licenses."],
  ["Ecosystem Transparency:", "Free of charge and non-commercial. We focus purely on regional capacity building."],
  ["Regional Pride & Global Standards:", "Aligning local innovations with global industry engineering practices."],
];

const h2 = "font-display text-[28px] leading-tight font-bold tracking-[-0.04em] text-fg md:text-[40px]";

export default function AboutPage() {
  return (
    <>
      <Navbar active="about" />
      <main id="main" className="flex-grow">
        <PageHeader
          kicker="01 — Platform"
          title="About JKOSI"
          subtitle="Jammu & Kashmir Open Source Initiative is a community-led non-profit dedicated to cataloging and vetting regional software assets."
          grid
        />
        <section className="mx-auto max-w-[1200px] px-6 py-16 md:py-[110px]">
          <h2 className="font-mono text-xs text-accent">Our Mission</h2>
          <p className="mt-6 max-w-[980px] font-display text-[22px] leading-[1.4] font-medium tracking-[-0.02em] text-fg md:text-[34px] md:leading-[1.3]">
            JKOSI is established to build regional tech capacity through international engineering standards. We provide developers, students, and researchers in Jammu &amp; Kashmir with a structured directory to showcase their work, submit it for community reviews, and get feedback from peer developers.
          </p>
        </section>
        <section className="border-t border-line">
          <div className="mx-auto max-w-[1200px] px-6 py-16 md:py-[100px]">
            <h2 className={h2}>What We Do</h2>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {WHAT.map(([n, title, body]) => (
                <Card key={n} className="p-7 md:p-9">
                  <span aria-hidden="true" className="absolute top-5 right-7 font-display text-[88px] leading-none font-bold tracking-[-0.05em] text-[#161616] [-webkit-text-stroke:1px_#2a2a2a]">
                    {n}
                  </span>
                  <h3 className="relative mt-20 font-display text-2xl font-semibold tracking-[-0.03em] text-fg">{title}</h3>
                  <p className="relative mt-3 max-w-[460px] text-[15px] leading-relaxed text-muted">{body}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>
        <section className="border-t border-line">
          <div className="mx-auto max-w-[1200px] px-6 py-16 md:py-[100px]">
            <h2 className={h2}>Our Core Values</h2>
            <ul className="mt-10 grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-line">
              {VALUES.map(([name, body]) => (
                <li key={name} className="border-t border-line pt-6 md:border-t-0 md:px-8 md:pt-0 md:first:pl-0">
                  <strong className="block font-display text-lg font-semibold tracking-[-0.02em] text-fg">{name}</strong>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import Toc from "@/components/ui/Toc";

const SECTIONS: { id: string; n: string; title: string; body: string }[] = [
  { id: "collect", n: "1", title: "Information We Collect", body: "When you submit a repository to the directory, we collect the details you provide (including Project Name, GitHub Repository Link, Technology Tags, Lead Developer Name, and Contact Email). We also cache public GitHub API data (such as stars, repository description, and weekly commits) to render the directory." },
  { id: "use", n: "2", title: "How We Use Your Data", body: "Contact emails and developer names are collected solely for repository moderation updates, security disclosures, and verified badge mappings. We display your public GitHub profile username and profile avatar image in the directory for project attribution." },
  { id: "storage", n: "3", title: "Cookies & Local Storage", body: "Our website uses local browser storage solely to save user theme preferences (e.g. Shalimar Rose, Spruce Moss, Gulmarg Ice) to ensure visual consistency when navigating between pages. No third-party tracking pixels or commercial ad cookies are used." },
  { id: "third-party", n: "4", title: "Third-Party Links", body: "Our directory contains links to external platforms like GitHub. We are not responsible for the privacy practices or content of external websites. We encourage you to review GitHub's terms of service when linking repositories." },
];

const TOC = [{ id: "transparency", label: "Data Transparency" }, ...SECTIONS.map((s) => ({ id: s.id, label: s.title }))];

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main id="main" className="flex-grow">
        <PageHeader
          kicker="03 — Legal"
          title="Privacy Policy"
          subtitle="Review how data and telemetry are processed inside the J&K Open Source Initiative."
          grid
        />
        <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-16 md:py-[90px] lg:grid-cols-[240px_minmax(0,720px)] lg:gap-20">
          <Toc items={TOC} />
          <div>
            <Card id="transparency" className="scroll-mt-24 border-[#4a2a17] bg-[linear-gradient(180deg,rgba(255,106,43,.07),var(--color-card))] p-6 md:p-8">
              <h2 className="font-display text-[22px] font-bold tracking-[-0.03em] text-fg">Data Transparency</h2>
              <p className="mt-3 text-base leading-[1.7] text-[#d4d4d4]">
                JKOSI is committed to maintaining privacy and transparency. We are a non-commercial community initiative, meaning we do not sell, rent, or trade your personal data.
              </p>
            </Card>
            {SECTIONS.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-24 border-b border-line py-10 last:border-b-0">
                <span className="font-mono text-xs text-accent">{s.n}.</span>
                <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-fg">{s.title}</h3>
                <p className="mt-3 text-base leading-[1.75] text-muted">{s.body}</p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

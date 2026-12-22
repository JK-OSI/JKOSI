import type { ReactNode } from "react";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";

const code = (t: string) => <code className="rounded-[5px] border border-line-strong bg-[#141414] px-1.5 py-0.5 font-mono text-[13px] text-[#d4d4d4]">{t}</code>;

const CRITERIA: { n: string; title: string; file: string; body: ReactNode }[] = [
  { n: "1", title: "Valid Open Source License", file: "LICENSE", body: <>Your project must include a standard open-source license (such as MIT, Apache 2.0, GPL v3, or BSD) located in a root-level {code("LICENSE")} file. Closed-source or proprietary code is not accepted.</> },
  { n: "2", title: "Comprehensive README.md", file: "README.md", body: <>The repository must contain a {code("README.md")} in the root directory detailing what the project does, installation commands, dependency configuration, and usage examples.</> },
  { n: "3", title: "No Hardcoded Secrets", file: ".env.template", body: <>Repositories must be free of committed API keys, passwords, database credentials, or secret tokens. Use environment variables (e.g. {code(".env.template")}) for configuration settings.</> },
  { n: "4", title: "Originality & Functional Utility", file: "src/", body: "Simple boilerplate projects, default tutorial copies, or forks without new commits are not accepted. The project should have functional code solving a real-world utility or contributing to a framework." },
];

const h2 = "font-display text-[28px] leading-tight font-bold tracking-[-0.04em] text-fg md:text-[40px]";

export default function GuidelinesPage() {
  return (
    <>
      <Navbar />
      <main id="main" className="flex-grow">
        <PageHeader
          kicker="02 — Guidelines"
          title="Ecosystem Standards"
          subtitle="Read the submission criteria and code health rules required to be cataloged in the J&K Open Source Initiative."
          grid
        />
        <section className="mx-auto max-w-[1200px] px-6 py-16 md:py-[100px]">
          <h2 className={h2}>Repository Submission Criteria</h2>
          <p className="mt-4 max-w-[760px] text-base leading-relaxed text-muted md:text-[17px]">
            To keep our directory high-quality and safe, all submitted repositories undergo a structural vetting check by admins and community maintainers. Make sure your repository meets the following four standards before submitting:
          </p>
          <ol className="mt-10 grid gap-4 md:grid-cols-2">
            {CRITERIA.map((c) => (
              <li key={c.n}>
                <Card className="h-full p-7">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-accent">{c.n}.</span>
                    <span aria-hidden="true" className="rounded-md border border-line-strong px-2 py-1 text-[11px] text-dim">{c.file}</span>
                  </div>
                  <h3 className="mt-6 font-display text-[21px] font-semibold tracking-[-0.03em] text-fg">{c.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-[1.7] text-muted">{c.body}</p>
                </Card>
              </li>
            ))}
          </ol>
          <Card className="mt-4 p-7 md:p-10">
            <h2 className="font-display text-[24px] font-bold tracking-[-0.03em] text-fg md:text-[30px]">Community Code of Conduct</h2>
            <p className="relative z-10 mt-4 max-w-[760px] text-base leading-relaxed text-muted">
              We strive to build a healthy, welcoming environment for regional technology growth. We expect contributors to respect different viewpoints, offer constructives critiques on reviews, maintain a collaborative attitude, and prioritize clean code and regional mentorship.
            </p>
            <div aria-hidden="true" className="pointer-events-none absolute -right-[120px] -bottom-[200px] size-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,106,43,.18),transparent_65%)]" />
          </Card>
        </section>
      </main>
      <Footer />
    </>
  );
}

import type { ReactNode } from "react";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import Card from "@/components/ui/Card";
import CopyButton from "@/components/ui/CopyButton";
import PageHeader from "@/components/ui/PageHeader";
import { cx } from "@/components/ui/cx";

const REQUESTS: { title: string; body: ReactNode; urgent?: boolean }[] = [
  { title: "Claim Repository Ownership", body: "If your project was submitted by another contributor and you want to link it to your GitHub profile, email us with your repository link and your GitHub username." },
  { title: "Remove a Repository", body: "If you want your repository removed from the public registry index, submit a request from the email associated with the project or open a GitHub issue." },
  {
    title: "Report Security Risks",
    body: (
      <>
        To report hardcoded API credentials, security vulnerabilities, or code violations, email us immediately with the subject line{" "}
        <strong className="font-mono text-[13px] font-medium text-accent">[SECURITY]</strong>.
      </>
    ),
    urgent: true,
  },
  { title: "General Queries", body: "For suggestions, partnership requests, or inquiries regarding mentorship programs, reach out to our community coordinators." },
];

const h2 = "font-display text-[24px] font-bold tracking-[-0.03em] text-fg md:text-[30px]";
const link = "mt-1 block break-all font-display text-lg font-semibold tracking-[-0.02em] text-fg transition-colors hover:text-accent";

export default function SupportPage() {
  return (
    <>
      <Navbar active="support" />
      <main id="main" className="flex-grow">
        <PageHeader
          kicker="04 — Support"
          title="Contact Support"
          subtitle="Need help submitting a repository, reporting an issue, or claiming project ownership? Get in touch with our team."
          grid
        />
        <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-16 md:py-[90px] lg:grid-cols-[minmax(0,1fr)_380px]">
          <section>
            <h2 className={h2}>Common Support Requests</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {REQUESTS.map((r) => (
                <Card key={r.title} className={cx("p-6 md:p-7", r.urgent && "border-[#4a2a17] bg-[linear-gradient(180deg,rgba(255,106,43,.07),var(--color-card))]")}>
                  <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-fg">{r.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{r.body}</p>
                </Card>
              ))}
            </div>
          </section>
          <section>
            <h2 className={h2}>Contact Information</h2>
            <Card className="mt-8 divide-y divide-line">
              <div className="flex items-center justify-between gap-3 p-6">
                <div className="min-w-0">
                  <span className="font-mono text-[11px] text-dim">Support Email</span>
                  <a href="mailto:jkosi.admin@gmail.com" className={link}>jkosi.admin@gmail.com</a>
                </div>
                <CopyButton value="jkosi.admin@gmail.com" label="Copy email" />
              </div>
              <div className="p-6">
                <span className="font-mono text-[11px] text-dim">Contact Number</span>
                <a href="tel:+919972588966" className={link}>+91 99725 88966</a>
              </div>
              <div className="p-6">
                <span className="font-mono text-[11px] text-dim">GitHub Repository</span>
                <a href="https://github.com/JK-OSI/JKOSI" target="_blank" rel="noreferrer" className={link}>JK-OSI/JKOSI</a>
              </div>
            </Card>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

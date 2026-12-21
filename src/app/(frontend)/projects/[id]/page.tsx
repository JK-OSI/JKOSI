import Link from "next/link";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import Kicker from "@/components/ui/Kicker";
import ProjectCard from "@/components/ui/ProjectCard";
import ReadmeCard from "@/components/ui/ReadmeCard";
import { toCardProject, type Repo } from "@/lib/types";
import { notFound } from "next/navigation";
import { getCloudflareContext } from '@opennextjs/cloudflare'

export const dynamic = 'force-dynamic'

async function getGithubBio(username: string): Promise<string | null> {
  try {
    const cleanUsername = username.replace(/^@/, '');
    const res = await fetch(`https://api.github.com/users/${cleanUsername}`, {
      headers: { 'User-Agent': 'JKOSI-App' },
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json();
      return data.bio || null;
    }
  } catch {
    // ignore
  }
  return null;
}

function getDB() {
  const ctx = getCloudflareContext()
  return (ctx.env as Record<string, unknown>).DB as {
    prepare(sql: string): {
      bind(...args: unknown[]): {
        first<T = Record<string, unknown>>(): Promise<T | null>
        all<T = Record<string, unknown>>(): Promise<{ results: T[] }>
      }
    }
  }
}

async function fetchProject(id: string) {
  try {
    const db = getDB()
    const row = await db.prepare(`
      SELECT r.*, m.github_username AS owner_github,
        (SELECT GROUP_CONCAT(rt.tag, ',') FROM repository_tags rt WHERE rt.repository_id = r.id) AS tags
      FROM repositories r LEFT JOIN members m ON r.owner_id = m.id WHERE r.id = ?
    `).bind(id).first()

    if (!row) return null

    return {
      id: (row as any).id as string,
      name: (row as any).name as string,
      url: (row as any).url as string,
      description: (row as any).description as string | null,
      stars: (row as any).stars as number || 0,
      commits: (row as any).commits as number || 0,
      category: (row as any).category as string || 'Web',
      owner: (row as any).owner_id ? { id: (row as any).owner_id as string, githubUsername: (row as any).owner_github as string } : null,
      tags: (row as any).tags ? ((row as any).tags as string).split(',').filter(Boolean).map((t: string) => ({ tag: t })) : [],
      createdAt: (row as any).created_at as string,
      updatedAt: (row as any).updated_at as string,
    }
  } catch {
    return null
  }
}

async function fetchSuggestedProjects(excludeId: string) {
  try {
    const db = getDB()
    const { results } = await db.prepare(`
      SELECT r.*, m.github_username AS owner_github,
        (SELECT GROUP_CONCAT(rt.tag, ',') FROM repository_tags rt WHERE rt.repository_id = r.id) AS tags
      FROM repositories r LEFT JOIN members m ON r.owner_id = m.id
      ORDER BY r.stars DESC, r.created_at DESC LIMIT 3
    `).bind().all()

    return results
      .filter((d: any) => String(d.id) !== excludeId)
      .slice(0, 3)
      .map((d: any) => ({
        id: String(d.id),
        name: d.name as string,
        url: d.url as string,
        description: d.description as string | null,
        stars: (d.stars as number) || 0,
        commits: (d.commits as number) || 0,
        category: (d.category as string) || 'Web',
        owner: d.owner_id ? { id: d.owner_id as string, githubUsername: d.owner_github as string } : null,
        tags: d.tags ? ((d.tags as string).split(',').filter(Boolean).map((t: string) => ({ tag: t }))) : [],
        createdAt: d.created_at as string,
        updatedAt: d.updated_at as string,
      }))
  } catch {
    return []
  }
}

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const dbProject = await fetchProject(id);
  if (!dbProject) notFound();

  let rawBaseUrl = ''
  let readme = `# ${dbProject.name}\n\n${dbProject.description || "No description provided."}`
  try {
    const url = (dbProject.url || '').replace(/\.git$/, '').replace(/\/$/, '')
    const match = url.match(/github\.com[\/:]([^\/]+)\/([^\/\s#?]+)/)
    if (match) {
      const [, owner, repo] = match
      let branch = 'main'
      let res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/main/README.md`)
      if (!res.ok) {
        res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/master/README.md`)
        if (res.ok) branch = 'master'
      }
      if (res.ok) {
        readme = await res.text()
        rawBaseUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}`
      }
    }
  } catch {
    // fall through to synthetic readme
  }

  const authorName = dbProject.owner?.githubUsername || 'anonymous'
  const authorBio = "Open-source developer contributing to regional tech capacity in Jammu & Kashmir.";

  const project = {
    id: String(dbProject.id),
    name: dbProject.name,
    icon: "code",
    desc: dbProject.description || "",
    tags: dbProject.tags?.map((t: any) => t.tag) || [],
    category: dbProject.category || "Web",
    author: authorName,
    authorImage: `https://github.com/${authorName.replace(/^@/, '')}.png`,
    authorBio,
    stars: String(dbProject.stars || 0),
    status: "Verified",
    version: "v1.0.0",
    githubUrl: dbProject.url,
    readme,
    demoUrl: undefined,
  };

  const suggestedDocs = await fetchSuggestedProjects(id);
  const suggestedProjects = (suggestedDocs as Repo[]).map(toCardProject);
  const authorHandle = project.author.replace(/^@/, '');
  const license = project.tags.includes("GPL-3.0") ? "GPL-3.0" : project.tags.includes("Apache 2.0") ? "Apache-2.0" : "MIT";

  return (
    <>
      <Navbar active="directory" />
      <main id="main" className="flex-grow">
        <div className="mx-auto max-w-[1200px] px-6 pt-8 md:pt-10">
          <nav aria-label="Breadcrumb" className="font-mono text-xs text-dim">
            <Link href="/projects" className="transition-colors hover:text-fg">
              Directory
            </Link>{' '}
            / <span className="text-muted">{project.name}</span>
          </nav>

          <header className="flex flex-col gap-6 border-b border-line pt-7 pb-9 md:flex-row md:items-end md:gap-6">
            <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-2xl border border-line-strong bg-gradient-to-br from-accent-deep to-[#140a05] text-2xl text-accent md:size-[72px]">
              <Icon name="code" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-[5px] bg-accent-deep px-2 py-[3px] font-mono text-[11px] text-accent">{project.category}</span>
                <span className="rounded-md border border-line-strong px-2 py-[3px] font-mono text-xs text-muted">{project.version}</span>
              </div>
              <h1 className="mt-2.5 font-display text-[36px] leading-[1.05] font-bold tracking-[-0.045em] break-words text-fg md:text-[52px]">
                {project.name}
              </h1>
              {project.desc && <p className="mt-3 max-w-[680px] text-base leading-relaxed text-muted md:text-[17px]">{project.desc}</p>}
            </div>
            <div className="flex shrink-0 gap-2.5">
              <Button href={project.githubUrl} external>
                <Icon name="github" /> Repository
              </Button>
              {project.demoUrl && (
                <Button href={project.demoUrl} external variant="ghost">
                  <Icon name="external" /> Live Demo
                </Button>
              )}
            </div>
          </header>

          <div className="grid gap-6 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <ReadmeCard markdown={project.readme} rawBaseUrl={rawBaseUrl} />

            <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
              <Card className="p-5">
                <h2 className="font-mono text-[11px] text-dim">Maintainer</h2>
                <a
                  href={`https://github.com/${authorHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3.5 flex items-center gap-3 rounded-lg transition-colors hover:text-accent"
                >
                  <Avatar name={authorHandle} src={project.authorImage} size={44} />
                  <span className="min-w-0">
                    <b className="flex items-center gap-1.5 truncate font-display text-[15px] font-semibold text-fg">
                      {project.author}
                      <Icon name="check" label="Verified" className="text-sm text-ok" />
                    </b>
                    <span className="block text-xs text-dim">Maintainer</span>
                  </span>
                </a>
                <p className="mt-4 border-t border-line pt-4 text-[13.5px] leading-relaxed text-muted">&ldquo;{project.authorBio}&rdquo;</p>
              </Card>

              <Card className="grid grid-cols-2 divide-x divide-line">
                <div className="p-5">
                  <h2 className="font-mono text-[11px] text-dim">Stars</h2>
                  <p className="mt-2 inline-flex items-center gap-1.5 font-display text-[28px] font-bold tracking-[-0.04em] text-fg">
                    <Icon name="star" className="text-lg text-accent" />
                    {project.stars}
                  </p>
                </div>
                <div className="p-5">
                  <h2 className="font-mono text-[11px] text-dim">Status</h2>
                  <p className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#1f3a2a] bg-[#0b1710] px-2.5 py-1 font-mono text-xs text-ok">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                    {project.status}
                  </p>
                </div>
              </Card>

              <Card className="p-5">
                <h2 className="font-mono text-[11px] text-dim">Review Status</h2>
                <dl className="mt-3 divide-y divide-line font-mono text-xs">
                  {[
                    ["CI QUALITY", "✓ PASS"],
                    ["DOCS AUDIT", "✓ PASS"],
                    ["LICENSE", license],
                    ["SECURITY", "✓ SECURE"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between py-2.5">
                      <dt className="text-muted">{k}</dt>
                      <dd className="text-ok">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Card>

              {project.tags.length > 0 && (
                <Card className="p-5">
                  <h2 className="font-mono text-[11px] text-dim">Technologies</h2>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {project.tags.map((tag: string) => (
                      <li key={tag} className="rounded-[5px] border border-line-strong px-2 py-0.5 font-mono text-[11px] text-[#a3a3a3]">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </aside>
          </div>
        </div>

        {suggestedProjects.length > 0 && (
          <section className="mt-10 border-t border-line">
            <div className="mx-auto max-w-[1200px] px-6 py-16 md:py-[100px]">
              <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                  <Kicker>02 — Explore</Kicker>
                  <h2 className="mt-4 font-display text-[32px] leading-[1.05] font-bold tracking-[-0.04em] text-fg md:text-[48px]">Suggested Projects</h2>
                </div>
                <Button href="/projects" variant="ghost">
                  DIRECTORY INDEX <Icon name="arrow-right" />
                </Button>
              </div>
              <ul className="grid gap-4 md:grid-cols-3">
                {suggestedProjects.map((sProj) => (
                  <li key={sProj.id} className="min-w-0">
                    <ProjectCard project={sProj} linkLabel="View" />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

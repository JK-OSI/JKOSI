"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import PageHeader from "@/components/ui/PageHeader";
import Chip from "@/components/ui/Chip";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import ProjectCard from "@/components/ui/ProjectCard";
import type { CardProject } from "@/lib/types";

export interface Project {
  id: string;
  name: string;
  desc: string;
  repo: string;
  category: string;
  author: string;
  stars: number;
  commits: number;
  tags: string[];
  authorImage?: string;
}

interface ProjectsClientProps {
  initialProjects: Project[];
}

const categories = ["All Projects", "Web", "Mobile", "AI/ML", "IoT", "Blockchain"];

const toCard = (p: Project): CardProject => ({
  id: p.id,
  name: p.name,
  description: p.desc,
  category: p.category,
  stars: p.stars,
  tags: p.tags,
  owner: p.author && p.author !== "anonymous" ? p.author.replace(/^@/, "") : null,
});

export default function ProjectsClient({ initialProjects }: ProjectsClientProps) {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search");

  const [searchQuery, setSearchQuery] = useState(urlSearch || "");
  const [activeFilter, setActiveFilter] = useState("All Projects");

  // Sync the box when the URL's ?search= changes (e.g. a search from the navbar).
  const [lastUrlSearch, setLastUrlSearch] = useState(urlSearch);
  if (urlSearch !== lastUrlSearch) {
    setLastUrlSearch(urlSearch);
    if (urlSearch !== null) setSearchQuery(urlSearch);
  }

  const q = searchQuery.toLowerCase();
  const filteredProjects = initialProjects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(q) ||
      project.desc.toLowerCase().includes(q) ||
      project.author.toLowerCase().includes(q) ||
      project.tags.some((tag) => tag.toLowerCase().includes(q));

    const matchesCategory =
      activeFilter === "All Projects" ||
      project.category.trim().toLowerCase() === activeFilter.trim().toLowerCase();

    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <Navbar active="directory" />

      <main id="main" className="flex-grow">
        <PageHeader
          kicker="01 — Registries"
          title="Project Directory"
          subtitle="Explore and collaborate on open-source projects designed to solve regional challenges and scale high-altitude utilities."
          grid
        />

        <div className="sticky top-16 z-30 border-b border-line bg-bg/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-6 py-4 md:flex-row md:items-center">
            <div className="relative md:w-[420px] md:shrink-0">
              <label htmlFor="directory-search" className="sr-only">
                Search by repository name, tech stack, or author
              </label>
              <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-dim" />
              <input
                id="directory-search"
                type="search"
                placeholder="Search by repository name, tech stack, or author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-[10px] border border-line-strong bg-card pr-4 pl-10 text-sm text-fg outline-none placeholder:text-dim focus:border-accent"
              />
            </div>
            <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 md:mx-0 md:flex-1 md:px-0 md:pb-0 [scrollbar-width:none]">
              {categories.map((cat) => (
                <Chip key={cat} active={activeFilter === cat} onClick={() => setActiveFilter(cat)}>
                  {cat}
                </Chip>
              ))}
            </div>
            <p aria-live="polite" className="shrink-0 font-mono text-xs text-dim md:ml-auto">
              {filteredProjects.length} projects
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-[1200px] px-6 pt-10 pb-24">
          {filteredProjects.length > 0 ? (
            <ul aria-label="Projects" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => (
                <li key={project.id} className="min-w-0">
                  <ProjectCard project={toCard(project)} linkLabel="Inspect" />
                </li>
              ))}
            </ul>
          ) : (
            <Card className="px-6 py-20 text-center">
              <span aria-hidden="true" className="mx-auto grid size-12 place-items-center rounded-xl border border-line-strong bg-[#141414] text-xl text-accent">
                <Icon name="search" />
              </span>
              <h2 className="mt-5 font-display text-xl font-semibold text-fg">No Projects Match</h2>
              <p className="mx-auto mt-2 max-w-[480px] text-[15px] leading-relaxed text-muted">
                No repositories match your active category or search string. Try searching for other technologies or clearing filters.
              </p>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

// JSON shapes the client sees from the API (see mapRepo in src/lib/db.ts).

export interface Repo {
  id: string
  name: string
  url: string
  description: string | null
  stars: number
  commits: number
  category: string
  owner: { id: string; githubUsername: string } | null
  tags: { tag: string }[]
  createdAt: string
  updatedAt: string
}

export interface CardProject {
  id: string
  name: string
  description: string
  category: string
  stars: number
  tags: string[]
  owner: string | null
}

export function toCardProject(r: Repo): CardProject {
  return {
    id: r.id,
    name: r.name,
    description: r.description || '',
    category: r.category || 'Web',
    stars: r.stars || 0,
    tags: (r.tags || []).map(t => t.tag),
    owner: r.owner?.githubUsername?.replace(/^@/, '') || null,
  }
}

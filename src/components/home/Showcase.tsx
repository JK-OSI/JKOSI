import Link from 'next/link'
import type { Repo } from '@/lib/types'
import { cx } from '@/components/ui/cx'

function Item({ repo }: { repo: Repo }) {
  return (
    <li data-testid="showcase-item" className="shrink-0 pr-3.5">
      <Link
        href={`/projects/${repo.id}`}
        className="flex min-w-[240px] items-center gap-3 rounded-xl border border-line bg-card px-4 py-3 transition-colors hover:border-[#333]"
      >
        <span aria-hidden="true" className="grid size-[34px] place-items-center rounded-[9px] border border-line-strong bg-[#141414] font-mono text-xs font-semibold text-accent">
          {repo.name.slice(0, 2).toUpperCase()}
        </span>
        <span className="min-w-0">
          <b className="block max-w-[180px] truncate font-display text-sm font-semibold text-fg">{repo.name}</b>
          <span className="mt-0.5 block font-mono text-[11px] text-dim">{repo.category}</span>
        </span>
        <span className="ml-auto rounded-[5px] border border-[#1f3a2a] px-1.5 py-0.5 font-mono text-[10px] text-ok">LIVE</span>
      </Link>
    </li>
  )
}

export default function Showcase({ projects }: { projects: Repo[] }) {
  if (projects.length === 0) return null
  const loop = projects.length >= 4
  return (
    <section aria-labelledby="showcase-title" className="border-y border-line py-6">
      <div className="mx-auto mb-4 flex max-w-[1200px] justify-between px-6 font-mono text-xs">
        <h2 id="showcase-title" className="text-accent">Active Showcases</h2>
        <span className="text-[#555]">live from the directory</span>
      </div>
      <div className={cx('overflow-hidden', loop && '[mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]')}>
        <div
          className={cx(
            'flex w-max',
            loop ? 'animate-[jk-marquee_40s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none' : 'mx-auto max-w-[1200px] px-6',
          )}
        >
          <ul className="flex">
            {projects.map(p => <Item key={p.id} repo={p} />)}
          </ul>
          {loop && (
            <ul data-testid="showcase-copy" aria-hidden="true" className="flex" inert>
              {projects.map(p => <Item key={`copy-${p.id}`} repo={p} />)}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

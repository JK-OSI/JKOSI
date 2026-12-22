import Link from 'next/link'
import type { CardProject } from '@/lib/types'
import Avatar from './Avatar'
import Icon from './Icon'
import { cardClass } from './Card'
import { cx } from './cx'

interface Props {
  project: CardProject
  linkLabel: 'View' | 'Inspect'
  className?: string
}

export default function ProjectCard({ project, linkLabel, className }: Props) {
  const { id, name, description, category, stars, tags, owner } = project
  const shown = tags.slice(0, 3)
  const rest = tags.length - shown.length
  return (
    <Link
      href={`/projects/${id}`}
      className={cx(
        cardClass(true, 'group flex h-full min-w-0 flex-col p-6'),
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="truncate rounded-[5px] bg-accent-deep px-2 py-[3px] font-mono text-[11px] font-medium text-accent">{category}</span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line-strong px-2 py-[3px] font-mono text-xs text-muted">
          <Icon name="star" label="Stars" className="text-[11px]" />
          {stars}
        </span>
      </div>
      <h3 className="mt-[18px] line-clamp-2 font-display text-[22px] leading-tight font-semibold tracking-[-0.02em] break-words text-fg">{name}</h3>
      {description && (
        <p data-testid="project-description" className="mt-2 line-clamp-3 text-[14.5px] leading-relaxed break-words text-muted">
          {description}
        </p>
      )}
      {shown.length > 0 && (
        <ul data-testid="project-tags" className="mt-4 flex flex-wrap gap-1.5">
          {shown.map(t => (
            <li key={t} className="max-w-full truncate rounded-[5px] border border-line-strong px-[7px] py-0.5 font-mono text-[11px] text-[#a3a3a3]">
              {t}
            </li>
          ))}
          {rest > 0 && <li className="rounded-[5px] border border-line-strong px-[7px] py-0.5 font-mono text-[11px] text-dim">+{rest}</li>}
        </ul>
      )}
      <div className="mt-auto flex items-center justify-between gap-3 pt-[22px] text-[13px]">
        {owner ? (
          <span data-testid="project-owner" className="flex min-w-0 items-center gap-2.5 text-muted">
            <Avatar name={owner} src={`https://github.com/${owner}.png?size=52`} />
            <span className="truncate">{owner}</span>
          </span>
        ) : (
          <span />
        )}
        <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-fg">
          {linkLabel}
          <Icon name="arrow-right" className="transition-transform group-hover:translate-x-[3px] motion-reduce:transition-none" />
        </span>
      </div>
    </Link>
  )
}

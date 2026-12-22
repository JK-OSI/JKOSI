import Link from 'next/link'
import type { ReactNode } from 'react'
import Icon from '@/components/ui/Icon'
import { cx } from '@/components/ui/cx'

export type AdminKey = 'submissions' | 'repositories' | 'join-applications' | 'subscribers'

const LINKS: { key: AdminKey; name: string }[] = [
  { key: 'submissions', name: 'Submissions' },
  { key: 'repositories', name: 'Repositories' },
  { key: 'join-applications', name: 'Join Applications' },
  { key: 'subscribers', name: 'Subscribers' },
]

interface Props {
  active: AdminKey
  userEmail: string | null
  counts?: Partial<Record<'submissions' | 'join-applications', number>>
  onLogout: () => void
  children: ReactNode
}

export function AdminLoading({ text = 'Loading...' }: { text?: string }) {
  return (
    <main className="grid min-h-screen place-items-center">
      <p role="status" className="font-mono text-sm text-muted">{text}</p>
    </main>
  )
}

export default function AdminShell({ active, userEmail, counts = {}, onLogout, children }: Props) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[200px_minmax(0,1fr)]">
      <aside className="border-b border-line bg-[#080808] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-4 px-5 pt-4 lg:pt-6">
          <span className="flex items-center gap-2 font-display text-[15px] font-bold tracking-[-0.02em] text-fg">
            <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-accent" />
            JKOSI Admin
          </span>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 py-3 lg:mt-4 lg:flex-col lg:py-0">
          {LINKS.map(({ key, name }) => {
            const on = key === active
            const count = key === 'submissions' || key === 'join-applications' ? counts[key] : undefined
            return (
              <Link
                key={key}
                href={`/admin/${key}`}
                aria-current={on ? 'page' : undefined}
                className={cx(
                  'flex shrink-0 items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13px] whitespace-nowrap transition-colors',
                  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
                  on ? 'bg-[#161616] font-semibold text-fg' : 'text-muted hover:text-fg',
                )}
              >
                {name}
                {!!count && <span className="font-mono text-[11px] text-accent">{count}</span>}
              </Link>
            )
          })}
        </nav>
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 lg:mt-auto lg:flex-col lg:items-stretch lg:py-4">
          <span className="min-w-0 truncate font-mono text-[11px] text-dim" title={userEmail ?? undefined}>{userEmail}</span>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 text-[13px] text-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Icon name="logout" /> Logout
          </button>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-[1240px] min-w-0 px-5 py-8 md:px-8 md:py-10">{children}</main>
    </div>
  )
}

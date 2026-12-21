import type { ReactNode } from 'react'
import { cx } from './cx'

interface Props {
  active?: boolean
  onClick?: () => void
  children: ReactNode
}

export default function Chip({ active = false, onClick, children }: Props) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cx(
        'shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] whitespace-nowrap transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        active ? 'border-fg bg-fg font-semibold text-bg' : 'border-line-strong text-muted hover:border-[#444] hover:text-fg',
      )}
    >
      {children}
    </button>
  )
}

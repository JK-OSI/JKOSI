import type { ReactNode } from 'react'
import { cx } from './cx'

export default function Kicker({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return (
    <p className={cx('flex items-center gap-2.5 font-mono text-xs font-medium text-accent', center && 'justify-center')}>
      <span aria-hidden="true" className="size-1.5 rounded-[2px] bg-accent" />
      {children}
    </p>
  )
}

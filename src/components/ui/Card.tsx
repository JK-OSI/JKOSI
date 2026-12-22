import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from './cx'

interface Props extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
  children: ReactNode
}

export const cardClass = (interactive = false, extra?: string) =>
  cx(
    'relative overflow-hidden rounded-[18px] border border-line bg-card',
    interactive && 'jk-card transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[#333] motion-reduce:transition-none motion-reduce:hover:translate-y-0',
    extra,
  )

export default function Card({ interactive, className, children, ...rest }: Props) {
  return (
    <div className={cardClass(interactive, className)} {...rest}>
      {children}
    </div>
  )
}

import Link from 'next/link'
import type { ButtonHTMLAttributes } from 'react'
import { cx } from './cx'

type Variant = 'primary' | 'ghost' | 'orange'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  href?: string
  external?: boolean
}

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-fg text-bg hover:bg-[#e5e5e5]',
  ghost: 'border border-line-strong text-[#e5e5e5] hover:border-[#444]',
  orange: 'bg-accent text-[#140a05] hover:bg-[#ff7d45]',
}

export const buttonClass = (variant: Variant = 'primary', extra?: string) =>
  cx(
    'group inline-flex items-center justify-center gap-2 rounded-[10px] px-[18px] py-[11px] text-sm font-semibold',
    'transition-[background,border-color,transform] duration-200 active:translate-y-px',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    'disabled:cursor-not-allowed disabled:opacity-50',
    VARIANTS[variant],
    extra,
  )

export default function Button({ variant = 'primary', href, external, className, children, type, ...rest }: Props) {
  const cls = buttonClass(variant, className)
  if (href) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noreferrer" className={cls}>
          {children}
        </a>
      )
    }
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    )
  }
  return (
    <button type={type ?? 'button'} className={cls} {...rest}>
      {children}
    </button>
  )
}

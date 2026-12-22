'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { cx } from '@/components/ui/cx'
import Icon from '@/components/ui/Icon'
import SearchBox from './SearchBox'
import { GITHUB_URL, NAV_LINKS, type NavKey } from './links'

interface Props {
  open: boolean
  onClose: () => void
  active?: NavKey
}

export default function MobileMenu({ open, onClose, active }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const panel = ref.current
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input') ?? [])
    focusables()[0]?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const items = focusables()
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    const mq = window.matchMedia('(min-width: 768px)')
    const onWide = (e: MediaQueryListEvent) => e.matches && onClose()
    document.addEventListener('keydown', onKey)
    mq.addEventListener('change', onWide)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onWide)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      ref={ref}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto border-t border-line bg-bg px-6 pt-6 pb-10 md:hidden"
    >
      <SearchBox id="mobile-search" onNavigate={onClose} />
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {NAV_LINKS.map(l => (
          <li key={l.key}>
            <Link
              href={l.href}
              onClick={onClose}
              aria-current={active === l.key ? 'page' : undefined}
              className={cx('flex items-center justify-between py-4 font-display text-2xl font-semibold tracking-tight', active === l.key ? 'text-accent' : 'text-fg')}
            >
              {l.label}
              <Icon name="arrow-right" className="text-lg text-dim" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex gap-3">
        <Link href="/join" onClick={onClose} className="flex-1 rounded-[10px] bg-accent py-3 text-center text-sm font-semibold text-[#140a05]">
          Join Us
        </Link>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="grid w-12 place-items-center rounded-[10px] border border-line-strong text-lg text-fg">
          <Icon name="github" label="GitHub" />
        </a>
      </div>
    </div>
  )
}

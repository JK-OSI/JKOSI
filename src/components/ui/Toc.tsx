'use client'

import { useEffect, useState } from 'react'
import { cx } from './cx'

export default function Toc({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const io = new IntersectionObserver(
      entries => {
        const hit = entries.find(e => e.isIntersecting)
        if (hit) setActive(hit.target.id)
      },
      { rootMargin: '-20% 0px -70% 0px' },
    )
    for (const { id } of items) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [items])

  return (
    <nav aria-label="On this page" className="sticky top-24 hidden self-start lg:block">
      <p className="font-mono text-[11px] text-dim">On this page</p>
      <ul className="mt-4 border-l border-line">
        {items.map(i => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? 'true' : undefined}
              className={cx(
                '-ml-px block border-l py-1.5 pl-4 text-sm transition-colors',
                active === i.id ? 'border-accent text-fg' : 'border-transparent text-muted hover:text-fg',
              )}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

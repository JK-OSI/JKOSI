'use client'

import { forwardRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Icon from '@/components/ui/Icon'
import { cx } from '@/components/ui/cx'
import { searchHref } from './links'

interface Props {
  id: string
  className?: string
  onNavigate?: () => void
  showHint?: boolean
}

const SearchBox = forwardRef<HTMLInputElement, Props>(function SearchBox({ id, className, onNavigate, showHint }, ref) {
  const router = useRouter()
  const [q, setQ] = useState('')
  return (
    <form
      role="search"
      className={cx('relative', className)}
      onSubmit={e => {
        e.preventDefault()
        router.push(searchHref(q))
        onNavigate?.()
      }}
    >
      <label htmlFor={id} className="sr-only">
        Search projects
      </label>
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-dim" />
      <input
        ref={ref}
        id={id}
        type="search"
        value={q}
        onChange={e => setQ(e.target.value)}
        placeholder="Search..."
        className="h-9 w-full rounded-[9px] border border-line-strong bg-[#0a0a0a] pr-9 pl-9 text-sm text-fg outline-none placeholder:text-dim focus:border-accent [&::-webkit-search-cancel-button]:hidden"
      />
      {showHint && (
        <kbd aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border border-line-strong px-1.5 font-mono text-[11px] text-dim">
          /
        </kbd>
      )}
    </form>
  )
})

export default SearchBox

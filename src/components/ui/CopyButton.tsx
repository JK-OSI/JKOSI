'use client'

import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

export default function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      return // Clipboard blocked: the value is still selectable next to the button.
    }
    setCopied(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <span className="inline-flex items-center gap-2">
      <span aria-live="polite" className="font-mono text-[11px] text-ok">{copied ? 'Copied' : ''}</span>
      <button
        type="button"
        aria-label={label}
        onClick={copy}
        className="grid size-9 place-items-center rounded-[9px] border border-line-strong text-muted transition-colors hover:border-[#444] hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Icon name={copied ? 'check' : 'copy'} />
      </button>
    </span>
  )
}

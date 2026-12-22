'use client'

import { useRef, useState } from 'react'
import GridCanvas from '@/components/ui/GridCanvas'
import { buttonClass } from '@/components/ui/Button'
import { cx } from '@/components/ui/cx'

type SubStatus = 'idle' | 'loading' | 'success' | 'error'

export default function FinalCta() {
  const [subEmail, setSubEmail] = useState('')
  const [subStatus, setSubStatus] = useState<SubStatus>('idle')
  const [subMessage, setSubMessage] = useState('')
  const inFlight = useRef(false)

  const subscribe = async () => {
    if (inFlight.current || !subEmail) return
    inFlight.current = true
    setSubStatus('loading')
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: subEmail }),
      })
      const data = await res.json()
      if (res.ok) {
        setSubStatus('success')
        setSubMessage(data.message)
        setSubEmail('')
      } else {
        throw new Error(data.error || 'Failed to subscribe')
      }
    } catch (err) {
      setSubStatus('error')
      setSubMessage((err as Error).message)
    } finally {
      inFlight.current = false
    }
  }

  return (
    <section id="newsletter" className="relative scroll-mt-20 overflow-hidden border-t border-line px-6 pt-24 pb-20 text-center md:pt-[150px] md:pb-[120px]">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[180px] opacity-35">
        <GridCanvas variant="noise" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(var(--color-bg)_0%,rgba(5,5,5,.2)_30%,var(--color-bg)_70%)]" />
      <div aria-hidden="true" className="jk-glow jk-drift bottom-[-340px] left-[calc(50%-350px)]" />
      <div className="relative z-10 mx-auto max-w-[860px]">
        <h2 className="font-display text-[36px] leading-[1.02] font-bold tracking-[-0.045em] text-fg md:text-[58px]">
          Ready to contribute to the region&apos;s future?
        </h2>
        <p className="mx-auto mt-[18px] max-w-[620px] text-base text-muted md:text-lg">
          Join a network of over 1,500 builders creating the foundations of Jammu &amp; Kashmir&apos;s digital sovereignty.
        </p>
        <form
          className="mx-auto mt-[30px] flex max-w-[460px] flex-col gap-2 sm:flex-row"
          onSubmit={e => {
            e.preventDefault()
            subscribe()
          }}
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            value={subEmail}
            onChange={e => {
              setSubEmail(e.target.value)
              setSubStatus('idle')
            }}
            className="min-w-0 flex-1 rounded-[10px] border border-line-strong bg-card px-3.5 py-3 text-sm text-fg outline-none placeholder:text-dim focus:border-accent"
          />
          <button type="submit" disabled={subStatus === 'loading' || !subEmail} className={buttonClass('orange')}>
            {subStatus === 'loading' ? 'Subscribing...' : 'Join Community'}
          </button>
        </form>
        <p role="status" aria-live="polite" className={cx('mt-4 min-h-5 font-mono text-sm', subStatus === 'success' ? 'text-ok' : 'text-bad')}>
          {subMessage}
        </p>
        <p className="mt-3 font-mono text-[11px] text-[#666]">NO SPAM · BI-WEEKLY NEWSLETTER ONLY</p>
      </div>
    </section>
  )
}

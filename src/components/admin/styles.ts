import { cx } from '@/components/ui/cx'

type Tone = 'neutral' | 'ok' | 'bad'

const TONES: Record<Tone, string> = {
  neutral: 'border-line-strong text-[#e5e5e5] hover:border-[#444]',
  ok: 'border-[#1f3a2a] bg-[#0b1710] text-ok hover:border-[#2f5a41]',
  bad: 'border-[#4a1d1f] bg-[#1a0b0c] text-bad hover:border-[#6d2b2e]',
}

export const actionClass = (tone: Tone = 'neutral') =>
  cx(
    'inline-flex items-center justify-center rounded-lg border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50',
    TONES[tone],
  )

export const tagClass = 'rounded-[5px] border border-line-strong px-1.5 py-0.5 font-mono text-[11px] text-muted'

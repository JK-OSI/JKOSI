import { cx } from './cx'

export type Status = 'pending' | 'approved' | 'rejected' | 'submitted' | 'in review' | 'live'

const TONE: Record<Status, string> = {
  pending: 'text-warn border-[#3d3216] bg-[#1a1508]',
  'in review': 'text-warn border-[#3d3216] bg-[#1a1508]',
  approved: 'text-ok border-[#1f3a2a] bg-[#0b1710]',
  live: 'text-ok border-[#1f3a2a] bg-[#0b1710]',
  rejected: 'text-bad border-[#4a1d1f] bg-[#1a0b0c]',
  submitted: 'text-muted border-line-strong bg-[#111]',
}

export default function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-md border px-2 py-[3px] font-mono text-[11px] font-medium', TONE[status], className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  )
}

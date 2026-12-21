import { cx } from './cx'
import Icon from './Icon'

interface Props {
  steps: string[]
  /** 1-based */
  current: number
  onStepClick?: (i: number) => void
  isEnabled?: (i: number) => boolean
}

export default function Stepper({ steps, current, onStepClick, isEnabled }: Props) {
  return (
    <ol className="flex flex-wrap items-center justify-center gap-2 md:gap-3.5">
      {steps.map((label, idx) => {
        const i = idx + 1
        const done = i < current
        const now = i === current
        const enabled = isEnabled ? isEnabled(i) : true
        return (
          <li key={label} className="flex items-center gap-2 md:gap-3.5">
            {idx > 0 && <span aria-hidden="true" className={cx('h-px w-6 md:w-10', done || now ? 'bg-accent' : 'bg-line-strong')} />}
            <button
              type="button"
              disabled={!enabled}
              aria-current={now ? 'step' : undefined}
              onClick={() => onStepClick?.(i)}
              className={cx(
                'flex items-center gap-2 rounded-full text-[13px] transition-colors disabled:cursor-not-allowed',
                'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
                now ? 'font-semibold text-fg' : done ? 'text-muted hover:text-fg' : 'text-dim',
              )}
            >
              <span
                aria-hidden="true"
                className={cx(
                  'grid size-7 place-items-center rounded-full border font-mono text-xs',
                  now && 'border-accent bg-accent text-[#140a05]',
                  done && 'border-accent text-accent',
                  !now && !done && 'border-line-strong',
                )}
              >
                {done ? <Icon name="check" /> : i}
              </span>
              <span className={cx(!now && 'hidden sm:inline')}>{label}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'
import { cx } from './cx'

const control = (error?: string) =>
  cx(
    'mt-2 block w-full rounded-[10px] border bg-[#070707] px-3.5 py-3 text-[15px] text-fg outline-none',
    'placeholder:text-dim transition-[border-color,box-shadow]',
    'focus:border-accent focus:shadow-[0_0_0_3px_rgba(255,106,43,.15)]',
    error ? 'border-bad-border' : 'border-line-strong',
  )

interface Common {
  id: string
  label: ReactNode
  error?: string
  hint?: ReactNode
}

function Wrap({ id, label, error, hint, children }: Common & { children: ReactNode }) {
  return (
    <div className="mt-5 first:mt-0">
      <label htmlFor={id} className="block text-[13px] font-medium text-[#d4d4d4]">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-dim">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-bad">
          {error}
        </p>
      )}
    </div>
  )
}

export function TextField({ id, label, error, hint, className, ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cx(control(error), className)}
        {...rest}
      />
    </Wrap>
  )
}

export function TextAreaField({ id, label, error, hint, className, ...rest }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <textarea
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cx(control(error), 'min-h-[120px] resize-y', className)}
        {...rest}
      />
    </Wrap>
  )
}

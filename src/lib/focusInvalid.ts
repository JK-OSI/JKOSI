import { flushSync } from 'react-dom'

/** Renders the errors, then takes the person to the first field that has one. Call from event handlers only. */
export function showErrors(apply: () => void) {
  flushSync(apply)
  document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus()
}

'use client'

import { useState } from 'react'
import { cx } from './cx'

export const initials = (name: string) => {
  const clean = name.replace(/^@/, '').trim()
  const parts = clean.split(/[\s._-]+/).filter(Boolean)
  const s = parts.length > 1 ? parts[0][0] + parts[1][0] : clean.slice(0, 2)
  return s.toUpperCase()
}

interface Props {
  name: string
  src?: string | null
  size?: number
  className?: string
}

export default function Avatar({ name, src, size = 26, className }: Props) {
  const [failed, setFailed] = useState(false)
  const style = { width: size, height: size, fontSize: Math.max(9, Math.round(size * 0.38)) }
  if (src && !failed) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} style={style} onError={() => setFailed(true)} className={cx('shrink-0 rounded-full bg-[#141414] object-cover', className)} />
  }
  return (
    <span aria-hidden="true" style={style} className={cx('grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-soft font-display font-semibold text-[#140a05]', className)}>
      {initials(name)}
    </span>
  )
}

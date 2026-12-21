import type { ReactNode } from 'react'
import Kicker from './Kicker'

interface Props {
  kicker: string
  title: ReactNode
  subtitle?: ReactNode
  aside?: ReactNode
  id?: string
  children: ReactNode
}

export default function Section({ kicker, title, subtitle, aside, id, children }: Props) {
  return (
    <section id={id} className="border-t border-line">
      <div className="mx-auto max-w-[1200px] px-6 py-16 md:py-[120px]">
        <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[720px]">
            <Kicker>{kicker}</Kicker>
            <h2 className="mt-4 font-display text-[32px] leading-[1.05] font-bold tracking-[-0.04em] text-fg md:text-[48px]">
              {title}
            </h2>
            {subtitle && <p className="mt-4 max-w-[600px] text-base leading-relaxed text-muted md:text-[17px]">{subtitle}</p>}
          </div>
          {aside && <div className="shrink-0">{aside}</div>}
        </div>
        {children}
      </div>
    </section>
  )
}

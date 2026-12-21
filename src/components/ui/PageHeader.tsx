import Kicker from './Kicker'
import GridCanvas from './GridCanvas'
import { cx } from './cx'

interface Props {
  kicker: string
  title: string
  subtitle: string
  align?: 'left' | 'center'
  grid?: boolean
}

export default function PageHeader({ kicker, title, subtitle, align = 'left', grid = false }: Props) {
  const center = align === 'center'
  return (
    <header className="relative overflow-hidden border-b border-line">
      {grid && (
        <div
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 md:block"
          style={{ maskImage: 'linear-gradient(90deg, transparent, #000 45%)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 45%)' }}
        >
          <GridCanvas variant="strip" cell={10} gap={4} />
        </div>
      )}
      <div className={cx('relative mx-auto max-w-[1200px] px-6 pt-16 pb-14 md:pt-24 md:pb-20', center && 'text-center')}>
        <Kicker center={center}>{kicker}</Kicker>
        <h1
          className={cx(
            'mt-5 font-display text-[40px] leading-[1.02] font-bold tracking-[-0.045em] text-fg md:text-[64px]',
            center ? 'mx-auto max-w-[860px]' : 'max-w-[760px]',
          )}
        >
          {title}
        </h1>
        <p className={cx('mt-5 text-base leading-relaxed text-muted md:text-lg', center ? 'mx-auto max-w-[620px]' : 'max-w-[580px]')}>
          {subtitle}
        </p>
      </div>
    </header>
  )
}

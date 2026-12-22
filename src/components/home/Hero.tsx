import Button from '@/components/ui/Button'
import GridCanvas from '@/components/ui/GridCanvas'
import Icon from '@/components/ui/Icon'
import OpenSourceLogo3D from './OpenSourceLogo3D'

export default function Hero() {
  return (
    <section className="relative overflow-hidden md:h-[840px]">
      <div aria-hidden="true" className="jk-glow jk-drift top-[-300px] left-[-160px]" />
      <div aria-hidden="true" className="jk-glow jk-drift top-[-120px] right-[-260px] [animation-delay:-9s]" />
      <div className="relative z-10 mx-auto flex max-w-[1200px] flex-col items-center justify-center gap-10 px-6 pt-14 text-center md:flex-row md:gap-12 md:pt-[110px] md:text-left lg:gap-20">
        <OpenSourceLogo3D className="size-[128px] shrink-0 md:size-[170px] lg:size-[250px]" />
        <div className="jk-enter">
          <span className="inline-flex items-center gap-2 rounded-full border border-line-strong py-1.5 pr-3.5 pl-2 text-[13px] text-muted">
            <b className="rounded-full bg-line px-2 py-0.5 font-mono text-[11px] font-medium text-accent-soft">JKOSI</b>
            V1.0.0
          </span>
          <h1 className="mt-6 font-display text-[44px] leading-[0.98] font-bold tracking-[-0.045em] text-fg sm:text-[60px] lg:text-[84px]">
            Jammu &amp; Kashmir
            <br />
            <span className="jk-shimmer bg-clip-text text-transparent">Open Source</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[580px] md:mx-0 text-base leading-relaxed text-[#8f8f8f] md:text-[19px]">
            Empowering regional developers. Building digital sovereignty. Driving local innovation through global open standards.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
            <Button href="/projects">
              Browse Directory <Icon name="arrow-right" className="transition-transform group-hover:translate-x-[3px]" />
            </Button>
            <Button href="/submit" variant="ghost">
              Submit a Project
            </Button>
          </div>
        </div>
      </div>
      <div className="relative mt-10 h-[220px] w-full md:absolute md:bottom-0 md:left-0 md:mt-0 md:h-[300px] [mask-image:linear-gradient(transparent,#000_45%)]">
        <GridCanvas variant="hero" animate />
      </div>
    </section>
  )
}

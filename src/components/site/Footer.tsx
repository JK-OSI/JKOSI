import Link from 'next/link'
import GridCanvas from '@/components/ui/GridCanvas'
import Icon, { type IconName } from '@/components/ui/Icon'
import { GITHUB_URL } from './links'

// The old footer's hub and forum icons pointed at "#". They show again once real URLs are set here.
const SOCIAL: { icon: IconName; label: string; href: string | null }[] = [
  { icon: 'hub', label: 'Community hub', href: null },
  { icon: 'forum', label: 'Community forum', href: null },
  { icon: 'github', label: 'GitHub', href: GITHUB_URL },
]

const linkCls = 'text-sm text-muted transition-colors hover:text-fg'

export default function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-line bg-bg">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-6 pt-16 pb-10 md:grid-cols-[1.4fr_1fr_1fr] md:pt-20">
        <div className="max-w-[420px]">
          <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-fg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.webp" alt="" width={32} height={32} className="size-8 object-contain" />
            JKOSI
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Jammu &amp; Kashmir Open Source Initiative is a community-led non-profit focused on building local tech capacity through global standards.
          </p>
          <ul className="mt-6 flex gap-2">
            {SOCIAL.filter(s => s.href).map(s => (
              <li key={s.icon}>
                <a
                  href={s.href!}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="grid size-9 place-items-center rounded-[9px] border border-line-strong text-base text-muted transition-colors hover:border-[#444] hover:text-fg"
                >
                  <Icon name={s.icon} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-labelledby="footer-nav">
          <h2 id="footer-nav" className="font-mono text-xs text-dim">Navigation</h2>
          <ul className="mt-4 space-y-3">
            <li><Link className={linkCls} href="/about">About Us</Link></li>
            <li><Link className={linkCls} href="/guidelines">Guidelines</Link></li>
            <li><Link className={linkCls} href="/privacy">Privacy Policy</Link></li>
            <li><Link className={linkCls} href="/support">Contact Support</Link></li>
          </ul>
        </nav>
        <nav aria-labelledby="footer-eco">
          <h2 id="footer-eco" className="font-mono text-xs text-dim">Ecosystem</h2>
          <ul className="mt-4 space-y-3">
            <li><a className={linkCls} href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub</a></li>
            <li><Link className={linkCls} href="/#newsletter">Newsletter</Link></li>
            <li><Link className={linkCls} href="/join">Mentorship</Link></li>
          </ul>
        </nav>
      </div>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 border-t border-line px-6 py-6 text-[13px] text-dim md:flex-row md:items-center md:justify-between">
        <p>© 2024 Jammu &amp; Kashmir Open Source Initiative. Empowering regional innovation through open collaboration.</p>
        <div className="flex gap-6">
          <span>Terms</span>
          <span>Cookies</span>
        </div>
      </div>
      <div className="pointer-events-none h-16 opacity-50" style={{ maskImage: 'linear-gradient(180deg, transparent, #000)', WebkitMaskImage: 'linear-gradient(180deg, transparent, #000)' }}>
        <GridCanvas variant="noise" cell={8} gap={4} />
      </div>
    </footer>
  )
}

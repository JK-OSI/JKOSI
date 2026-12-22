export type NavKey = 'directory' | 'submit' | 'about' | 'support' | 'join'

export const NAV_LINKS: { key: Exclude<NavKey, 'join'>; label: string; href: string }[] = [
  { key: 'directory', label: 'Directory', href: '/projects' },
  { key: 'submit', label: 'Submit', href: '/submit' },
  { key: 'about', label: 'About', href: '/about' },
  { key: 'support', label: 'Support', href: '/support' },
]

export const GITHUB_URL = 'https://github.com/JK-OSI/JKOSI'

export const searchHref = (q: string) => (q.trim() ? `/projects?search=${encodeURIComponent(q.trim())}` : '/projects')

export const isTypingTarget = (t: EventTarget | null) => {
  if (!(t instanceof HTMLElement)) return false
  const tag = t.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable
}

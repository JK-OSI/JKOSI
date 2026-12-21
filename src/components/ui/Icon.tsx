import type { ReactNode } from 'react'

export type IconName =
  | 'arrow-right' | 'arrow-left' | 'search' | 'github' | 'star' | 'menu' | 'close' | 'check'
  | 'copy' | 'external' | 'code' | 'brush' | 'school' | 'layers' | 'build' | 'mail' | 'phone'
  | 'hub' | 'forum' | 'logout'

const stroke = (d: ReactNode) => d

const PATHS: Record<IconName, ReactNode> = {
  'arrow-right': stroke(<><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>),
  'arrow-left': stroke(<><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></>),
  search: stroke(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"
    />
  ),
  star: stroke(<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.4l6.1-.8Z" />),
  menu: stroke(<><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>),
  close: stroke(<><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>),
  check: stroke(<path d="m5 12.5 4.5 4.5L19 7.5" />),
  copy: stroke(<><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h8" /></>),
  external: stroke(<><path d="M14 4h6v6" /><path d="M20 4 11 13" /><path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4" /></>),
  code: stroke(<><path d="m8 7-5 5 5 5" /><path d="m16 7 5 5-5 5" /></>),
  brush: stroke(<><path d="M18.4 2.6a2 2 0 0 1 2.9 2.9L11 15.8 8.2 13Z" /><path d="M7 14.5c-2 0-3.5 1.6-3.5 3.5 0 1.2-.7 2-1.5 2.5 3.8.8 7.5-.5 7.5-3.5" /></>),
  school: stroke(<><path d="m2 9 10-5 10 5-10 5Z" /><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" /></>),
  layers: stroke(<><path d="m12 3 9 5-9 5-9-5Z" /><path d="m3 13 9 5 9-5" /></>),
  build: stroke(<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4Z" />),
  mail: stroke(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
  phone: stroke(<path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z" />),
  hub: stroke(<><circle cx="12" cy="12" r="2.5" /><circle cx="5" cy="5" r="1.8" /><circle cx="19" cy="5" r="1.8" /><circle cx="5" cy="19" r="1.8" /><circle cx="19" cy="19" r="1.8" /><path d="m6.3 6.3 3.9 3.9M17.7 6.3l-3.9 3.9M6.3 17.7l3.9-3.9M17.7 17.7l-3.9-3.9" /></>),
  forum: stroke(<><path d="M4 5h11v8H8l-4 3Z" /><path d="M15 9h5v8l-3-2h-6v-2" /></>),
  logout: stroke(<><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 17l-5-5 5-5" /><path d="M5 12h11" /></>),
}

interface Props {
  name: IconName
  className?: string
  label?: string
}

export default function Icon({ name, className, label }: Props) {
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const }
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      focusable="false"
      {...a11y}
    >
      {PATHS[name]}
    </svg>
  )
}

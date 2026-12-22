// The public member shape from /api/members. Approving an application stores the role as a "[ROLE]" prefix on the bio.

export interface Member {
  id: string
  fullName: string | null
  githubUsername: string
  avatarUrl: string | null
  bio: string | null
  location: string | null
}

export function roleOf(bio: string | null): { tag: 'VOLUNTEER' | 'MENTOR' | 'MEMBER'; text: string } {
  const b = bio || ''
  if (b.startsWith('[VOLUNTEER]')) return { tag: 'VOLUNTEER', text: b.replace('[VOLUNTEER]', '').trim() }
  if (b.startsWith('[MENTOR]')) return { tag: 'MENTOR', text: b.replace('[MENTOR]', '').trim() }
  return { tag: 'MEMBER', text: b }
}

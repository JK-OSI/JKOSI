import { render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import Home from '@/app/(frontend)/page'
import Community from './Community'
import type { Member } from '@/lib/members'

const member = (i: number, bio: string | null = null): Member => ({
  id: `m${i}`, fullName: `Person ${i}`, githubUsername: `person${i}`, avatarUrl: null, bio, location: 'Srinagar',
})
const counts = { projects: 12, members: 40, volunteers: 25, mentors: 9 }

afterEach(() => vi.unstubAllGlobals())

const stat = (label: string) => screen.getByText(label, { selector: 'dt' }).parentElement!

describe('Community', () => {
  test('shows the project, member, volunteer and mentor counts', () => {
    render(<Community members={[member(1)]} counts={counts} />)
    expect(within(stat('Projects')).getByText('12')).toBeInTheDocument()
    expect(within(stat('Members')).getByText('40')).toBeInTheDocument()
    expect(within(stat('Volunteers')).getByText('25')).toBeInTheDocument()
    expect(within(stat('Mentors')).getByText('9')).toBeInTheDocument()
  })

  test('shows at most six member cards, with the role taken out of the bio text', () => {
    render(<Community members={[member(1, '[MENTOR] Teaches Rust'), ...[2, 3, 4, 5, 6, 7].map(i => member(i))]} counts={counts} />)
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6)
    expect(screen.getByText('MENTOR')).toBeInTheDocument()
    expect(screen.getByText('Teaches Rust')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Join Us/ })).toHaveAttribute('href', '/join')
  })

  test('a count that did not load shows a dash, never a false zero', () => {
    render(<Community members={[member(1)]} counts={{ ...counts, projects: null }} />)
    expect(within(stat('Projects')).getByText('–')).toBeInTheDocument()
  })

  test('with no members yet it keeps the counts and invites people to join', () => {
    render(<Community members={[]} counts={{ projects: 1, members: 0, volunteers: 0, mentors: 0 }} />)
    expect(screen.getByText('No Public Members Listed Yet')).toBeInTheDocument()
    expect(within(stat('Members')).getByText('0')).toBeInTheDocument()
  })
})

test('the home page fills the section from the live totals', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => ({
    ok: true,
    json: async () => url.startsWith('/api/members')
      ? { docs: [member(1, '[VOLUNTEER] Hi')], total: 130, volunteers: 101, mentors: 7 }
      : { docs: [], total: 210 },
  })))
  render(<Home />)
  await waitFor(() => expect(within(stat('Members')).getByText('130')).toBeInTheDocument())
  expect(within(stat('Volunteers')).getByText('101')).toBeInTheDocument()
  expect(within(stat('Mentors')).getByText('7')).toBeInTheDocument()
  expect(within(stat('Projects')).getByText('210')).toBeInTheDocument()
  expect(screen.getByText('Person 1')).toBeInTheDocument()
})

test('the home page leaves the section out when members cannot be loaded', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (url.startsWith('/api/members')) return { ok: false, json: async () => ({ error: 'down' }) }
    return { ok: true, json: async () => ({ docs: [], total: 0 }) }
  }))
  render(<Home />)
  await waitFor(() => expect(screen.queryByText('Meet the Community')).toBeNull())
})

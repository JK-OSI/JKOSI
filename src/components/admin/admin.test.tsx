import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import AdminShell from './AdminShell'
import AdminTable from './AdminTable'
import AdminSubmissions from '@/app/admin/submissions/page'
import AdminRepositories from '@/app/admin/repositories/page'
import AdminJoinApplications from '@/app/admin/join-applications/page'

const sub = (over: object) => ({
  id: 's1', projectName: 'Koshur OCR', repoUrl: 'https://github.com/a/koshur', description: 'Reads Kashmiri script.',
  status: 'pending', fullName: 'Alice Dar', email: 'alice@example.com', githubUsername: 'alice', bio: '',
  techStack: [{ tech: 'Python' }], createdAt: '2026-01-02T00:00:00Z', ...over,
})

const app = { id: 'j1', role: 'Mentor', fullName: 'Bilal Mir', email: 'bilal@example.com', skills: 'React, Go', bio: 'Teaches.', status: 'pending', createdAt: '2026-01-02T00:00:00Z' }

function stubApi(docs: Record<string, object[]>) {
  const f = vi.fn(async (url: string, init?: RequestInit) => {
    void init
    if (url.includes('/api/auth/me')) return { ok: true, json: async () => ({ user: { email: 'admin@example.com' } }) }
    const key = Object.keys(docs).find(k => url === k || url.startsWith(`${k}?`))
    return { ok: true, json: async () => ({ docs: key ? docs[key] : [] }) }
  })
  vi.stubGlobal('fetch', f)
  return f
}

const calls = (f: ReturnType<typeof stubApi>, method: string) => f.mock.calls.filter(c => c[1]?.method === method)

beforeEach(() => localStorage.setItem('jkosi-admin-token', 'test'))
afterEach(() => { vi.unstubAllGlobals(); localStorage.clear() })

describe('AdminShell', () => {
  test('marks the active link, shows the email and logs out', async () => {
    const onLogout = vi.fn()
    render(<AdminShell active="repositories" userEmail="a@b.c" onLogout={onLogout}>body</AdminShell>)
    expect(screen.getByRole('link', { name: 'Repositories' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Submissions' })).not.toHaveAttribute('aria-current')
    expect(screen.getByText('a@b.c')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Logout' }))
    expect(onLogout).toHaveBeenCalledTimes(1)
  })
})

describe('AdminTable', () => {
  test('shows the empty text when there are no rows', () => {
    render(<AdminTable columns={[{ key: 'a', label: 'Project' }]} empty="No submissions yet">{[]}</AdminTable>)
    expect(screen.getByText('No submissions yet')).toBeInTheDocument()
  })
})

describe('Submissions list', () => {
  test('keeps every detail, filters by status and approves', async () => {
    const f = stubApi({ '/api/submissions': [sub({}), sub({ id: 's2', projectName: 'Chinar Maps', status: 'approved' })] })
    render(<AdminSubmissions />)
    expect(await screen.findByText('Koshur OCR')).toBeInTheDocument()
    expect(screen.getAllByText('alice@example.com')).toHaveLength(2)
    expect(screen.getAllByText('Reads Kashmiri script.')).toHaveLength(2)
    expect(screen.getAllByText('Python')).toHaveLength(2)
    expect(screen.getByText('Pending: 1')).toBeInTheDocument()
    // Below desktop width rows stack, so each cell must carry its own column label.
    expect(screen.getByText('Koshur OCR').closest('td')).toHaveAttribute('data-label', 'Project')
    expect(screen.getAllByText('pending')[0].closest('td')).toHaveAttribute('data-label', 'Status')
    expect(screen.getByText('Approved: 1')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Pending' }))
    expect(screen.queryByText('Chinar Maps')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }))
    await waitFor(() => expect(screen.getByText('Approved: 2')).toBeInTheDocument())
    expect(calls(f, 'PATCH')[0][0]).toBe('/api/submissions/s1')
    expect(calls(f, 'PATCH')[0][1]!.body).toBe('{"status":"approved"}')
  })
})

describe('Repositories list', () => {
  test('deletes only after the inline confirm', async () => {
    const f = stubApi({ '/api/repositories': [{ id: 'r1', name: 'Chinar Maps', url: 'https://github.com/a/c', description: 'Maps', category: 'Web', stars: 3, owner: null, tags: [], createdAt: '2026-01-02T00:00:00Z' }] })
    render(<AdminRepositories />)
    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }))
    expect(screen.getByText('Delete this repository?')).toBeInTheDocument()
    expect(calls(f, 'DELETE')).toHaveLength(0)
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(await screen.findByText('No repositories yet')).toBeInTheDocument()
    expect(calls(f, 'DELETE')).toHaveLength(1)
  })
})

describe('Join applications', () => {
  test('delete asks inline and sends nothing until confirmed', async () => {
    const f = stubApi({ '/api/join': [app] })
    const nativeConfirm = vi.fn(() => true)
    vi.stubGlobal('confirm', nativeConfirm)
    render(<AdminJoinApplications />)
    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }))
    const ask = screen.getByText('Are you sure you want to delete this application?')
    expect(nativeConfirm).not.toHaveBeenCalled()
    expect(calls(f, 'DELETE')).toHaveLength(0)
    await userEvent.click(within(ask.parentElement!).getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText('Bilal Mir')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    await waitFor(() => expect(screen.queryByText('Bilal Mir')).toBeNull())
    expect(calls(f, 'DELETE')).toHaveLength(1)
  })
})

import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import JoinCommunity from './page'

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })

const okMembers = { ok: true, json: async () => ({ docs: [] }) }

function stubFetch(join: (...a: unknown[]) => unknown) {
  const f = vi.fn((url: string) => (String(url).includes('/api/members') ? Promise.resolve(okMembers) : join()))
  vi.stubGlobal('fetch', f)
  return f
}

async function fillToStep3() {
  await userEvent.click(screen.getByRole('button', { name: /Apply as Mentor/ }))
  await screen.findByLabelText('Full Name')
  fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Alice Dar' } })
  fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: 'alice@example.com' } })
  await userEvent.click(screen.getByRole('button', { name: /Continue to Skills/ }))
  fireEvent.change(screen.getByLabelText('Skills (Comma separated)'), { target: { value: 'React' } })
  fireEvent.change(screen.getByLabelText('Bio'), { target: { value: 'I mentor students in Srinagar.' } })
}

describe('Join page', () => {
  test('choosing a role marks it selected', async () => {
    stubFetch(() => new Promise(() => {}))
    render(<JoinCommunity />)
    const mentor = screen.getByRole('button', { name: /Apply as Mentor/ })
    await userEvent.click(mentor)
    expect(mentor).toHaveAttribute('aria-pressed', 'true')
    expect(mentor).toHaveTextContent('Selected Path')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  test('members load state and empty state use the original text', async () => {
    let resolveMembers!: (v: unknown) => void
    vi.stubGlobal('fetch', vi.fn(() => new Promise(r => { resolveMembers = r })))
    render(<JoinCommunity />)
    expect(screen.getByText('Loading community members...')).toBeInTheDocument()
    await act(async () => resolveMembers(okMembers))
    expect(await screen.findByText('No Public Members Listed Yet')).toBeInTheDocument()
  })

  test('a failed submission shows an inline error, keeps values and re-enables the button', async () => {
    stubFetch(() => Promise.reject(new Error('offline')))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<JoinCommunity />)
    await fillToStep3()
    await userEvent.click(screen.getByRole('button', { name: /Submit Application/ }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByLabelText('Bio')).toHaveValue('I mentor students in Srinagar.')
    expect(screen.getByRole('button', { name: /Submit Application/ })).toBeEnabled()
    expect(screen.queryByText('Welcome to JKOSI!')).toBeNull()
  })

  test('a double click sends one request and success shows the welcome', async () => {
    let resolve!: (v: unknown) => void
    const f = stubFetch(() => new Promise(r => { resolve = r }))
    render(<JoinCommunity />)
    await fillToStep3()
    const btn = screen.getByRole('button', { name: /Submit Application/ })
    act(() => { fireEvent.click(btn); fireEvent.click(btn) })
    expect(f.mock.calls.filter(c => String(c[0]).includes('/api/join'))).toHaveLength(1)
    await act(async () => resolve({ ok: true, json: async () => ({}) }))
    expect(await screen.findByText('Welcome to JKOSI!')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explore Directory' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Submit Another' })).toBeInTheDocument()
  })

  test('a rejected step moves focus to the first invalid field', async () => {
    stubFetch(() => new Promise(() => {}))
    render(<JoinCommunity />)
    await userEvent.click(screen.getByRole('button', { name: /Apply as Mentor/ }))
    await screen.findByLabelText('Full Name')
    await userEvent.click(screen.getByRole('button', { name: /Continue to Skills/ }))
    expect(screen.getByLabelText('Full Name')).toHaveFocus()
  })
})

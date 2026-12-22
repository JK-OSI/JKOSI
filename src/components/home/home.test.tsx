import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import Home from '@/app/(frontend)/page'
import Featured from './Featured'
import Showcase from './Showcase'
import FinalCta from './FinalCta'
import type { Repo } from '@/lib/types'

const repo = (i: number): Repo => ({
  id: `r${i}`, name: `Repo ${i}`, url: `https://github.com/a/r${i}`, description: `Desc ${i}`, stars: i, commits: 0,
  category: 'Web', owner: { id: 'm', githubUsername: 'alice' }, tags: [{ tag: 'ts' }], createdAt: '', updatedAt: '',
})

afterEach(() => vi.unstubAllGlobals())

describe('Home page', () => {
  test('keeps every original section and has one h1', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ docs: [] }) })))
    render(<Home />)
    for (const text of [
      'Ecosystem Domains', 'Community Ecosystem', 'Submission Workflow', 'Community Quality Standards',
      'Common Questions', 'Who can submit a project to JKOSI?', 'What happens after I submit my project?',
      'Is there mentorship available for beginners?', 'Do I need to be in J&K to contribute?',
      "Ready to contribute to the region's future?", 'Browse Directory', 'Submit a Project',
      'Any Stack or Language', 'Any Project Scope', 'Any Practical Utility', 'Ecosystem Pillars',
      'Register Repository', 'Community Audit', 'Gallery Promotion', 'Vulnerability Scanning',
      'Start Coding', 'Improve UX', 'Become a Mentor', 'Learn about our mission',
    ]) {
      expect(screen.getAllByText(text).length, text).toBeGreaterThan(0)
    }
    expect(screen.getByRole('button', { name: 'Join Community' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    await waitFor(() => expect(fetch).toHaveBeenCalled())
  })

  test('role cards link to the right pages', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<Home />)
    expect(screen.getByRole('link', { name: /Start Coding/ })).toHaveAttribute('href', '/submit')
    expect(screen.getByRole('link', { name: /Improve UX/ })).toHaveAttribute('href', '/join')
    expect(screen.getByRole('link', { name: /Become a Mentor/ })).toHaveAttribute('href', '/join')
    expect(screen.getByRole('link', { name: /Learn about our mission/ })).toHaveAttribute('href', '/about')
  })
})

describe('Featured', () => {
  test('shows three skeletons while loading', () => {
    render(<Featured projects={null} />)
    expect(screen.getAllByTestId('skeleton')).toHaveLength(3)
  })

  test('invites a submission when empty', () => {
    render(<Featured projects={[]} />)
    expect(screen.getByRole('link', { name: /Submit a Project/ })).toHaveAttribute('href', '/submit')
  })

  test('shows the first three projects', () => {
    render(<Featured projects={[repo(1), repo(2), repo(3), repo(4)]} />)
    expect(screen.getByText('Repo 1')).toBeInTheDocument()
    expect(screen.queryByText('Repo 4')).toBeNull()
  })
})

describe('Showcase', () => {
  test('renders nothing with no projects', () => {
    const { container } = render(<Showcase projects={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  test('a short list wraps instead of being cut off, and is not duplicated', () => {
    render(<Showcase projects={[repo(1), repo(2), repo(3)]} />)
    const items = screen.getAllByTestId('showcase-item')
    expect(items).toHaveLength(3)
    expect(items[0].parentElement).toHaveClass('flex-wrap')
  })

  test('the loop repeats a small list until half the track fills a wide screen, and hides the copies', () => {
    render(<Showcase projects={[1, 2, 3, 4].map(repo)} />)
    const copy = screen.getByTestId('showcase-copy')
    expect(copy).toHaveAttribute('aria-hidden', 'true')
    const all = screen.getAllByTestId('showcase-item').length
    expect(all % 8).toBe(0) // two identical halves of whole lists
    expect((all / 2) * 254).toBeGreaterThanOrEqual(2560)
    expect(all - within(copy).getAllByTestId('showcase-item').length).toBe(4)
  })

  test('the loop runs at the same speed however many projects there are', () => {
    const secondsPerItem = (n: number) => {
      const { unmount } = render(<Showcase projects={Array.from({ length: n }, (_, i) => repo(i))} />)
      const track = screen.getByTestId('showcase-track')
      const value = parseFloat(track.style.animationDuration) / (screen.getAllByTestId('showcase-item').length / 2)
      unmount()
      return value
    }
    expect(secondsPerItem(5)).toBe(secondsPerItem(100))
  })
})

describe('FinalCta newsletter', () => {
  test('a network failure shows an error, keeps the email and re-enables the button', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('Network down') }))
    render(<FinalCta />)
    const input = screen.getByPlaceholderText('Enter your email address')
    await userEvent.type(input, 'a@b.co')
    await userEvent.click(screen.getByRole('button', { name: 'Join Community' }))
    const live = await screen.findByRole('status')
    await waitFor(() => expect(live).toHaveTextContent('Network down'))
    expect(input).toHaveValue('a@b.co')
    expect(screen.getByRole('button', { name: 'Join Community' })).toBeEnabled()
  })

  test('a double click sends one request', async () => {
    let resolve!: (v: unknown) => void
    const f = vi.fn(() => new Promise(r => { resolve = r }))
    vi.stubGlobal('fetch', f)
    render(<FinalCta />)
    await userEvent.type(screen.getByPlaceholderText('Enter your email address'), 'a@b.co')
    const btn = screen.getByRole('button', { name: 'Join Community' })
    act(() => { fireEvent.click(btn); fireEvent.click(btn) })
    expect(f).toHaveBeenCalledTimes(1)
    await act(async () => resolve({ ok: true, json: async () => ({ message: 'Subscribed!' }) }))
    expect(await within(screen.getByRole('status')).findByText('Subscribed!')).toBeInTheDocument()
  })
})

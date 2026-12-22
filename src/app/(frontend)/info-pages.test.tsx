import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import About from './about/page'
import Support from './support/page'
import Guidelines from './guidelines/page'
import Privacy from './privacy/page'
import CopyButton from '@/components/ui/CopyButton'

const expectText = (items: (string | RegExp)[]) => {
  for (const t of items) expect(screen.getAllByText(t).length, String(t)).toBeGreaterThan(0)
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
}

describe('info pages keep their content', () => {
  test('About', () => {
    render(<About />)
    expectText(['About JKOSI', 'Our Mission', 'What We Do', 'Our Core Values', 'Vetted Repository Directory', 'Peer Review Audits', /Open Source First/, /Regional Pride & Global Standards/])
  })

  test('Support', () => {
    render(<Support />)
    expectText(['Contact Support', 'Claim Repository Ownership', 'Remove a Repository', 'Report Security Risks', 'General Queries', 'jkosi.admin@gmail.com', '+91 99725 88966', 'JK-OSI/JKOSI'])
    expect(screen.getByRole('link', { name: '+91 99725 88966' })).toHaveAttribute('href', 'tel:+919972588966')
    expect(screen.getByRole('link', { name: 'jkosi.admin@gmail.com' })).toHaveAttribute('href', 'mailto:jkosi.admin@gmail.com')
  })

  test('Guidelines', () => {
    render(<Guidelines />)
    expectText(['Ecosystem Standards', 'Repository Submission Criteria', 'Valid Open Source License', 'Comprehensive README.md', 'No Hardcoded Secrets', 'Originality & Functional Utility', 'Community Code of Conduct'])
  })

  test('Privacy', () => {
    render(<Privacy />)
    expectText(['Privacy Policy', 'Data Transparency', 'Information We Collect', 'How We Use Your Data', 'Cookies & Local Storage', 'Third-Party Links'])
  })
})

test('CopyButton copies the value and confirms', async () => {
  const writeText = vi.fn(async () => {})
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  render(<CopyButton value="a@b.c" label="Copy email" />)
  await act(async () => { await userEvent.click(screen.getByRole('button', { name: 'Copy email' })) })
  expect(writeText).toHaveBeenCalledWith('a@b.c')
  expect(screen.getByText('Copied')).toBeInTheDocument()
})

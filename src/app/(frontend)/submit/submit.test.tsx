import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import SubmitProject from './page'

afterEach(() => vi.unstubAllGlobals())

const GUIDELINES = [
  'Add an Open-Source License', 'Publish the Complete Source Code', 'Provide Clear Documentation', 'Give Proper Attribution',
  'Make the Project Reproducible', 'Be Transparent', 'Respect Privacy and Intellectual Property', 'Support Community Contributions',
]

async function openForm() {
  render(<SubmitProject />)
  await userEvent.click(screen.getByRole('button', { name: /I Understand, Continue/ }))
}

async function fillToFinal() {
  await openForm()
  fireEvent.change(screen.getByLabelText('Project Name'), { target: { value: 'Koshur OCR' } })
  fireEvent.change(screen.getByLabelText('Repository Link'), { target: { value: 'https://github.com/a/koshur' } })
  fireEvent.change(screen.getByLabelText('Project Description'), { target: { value: 'Reads Kashmiri script from images.' } })
  await userEvent.click(screen.getByRole('button', { name: /^Continue/ }))
  await userEvent.click(screen.getByRole('button', { name: /^Continue/ }))
  fireEvent.change(screen.getByLabelText('Lead Developer Name'), { target: { value: 'Alice Dar' } })
  fireEvent.change(screen.getByLabelText('Contact Email'), { target: { value: 'alice@example.com' } })
  fireEvent.change(screen.getByLabelText('GitHub Username'), { target: { value: 'alice' } })
  fireEvent.change(screen.getByLabelText('Maintainer Biography / About You'), { target: { value: 'I build OCR tools.' } })
  await userEvent.click(screen.getByRole('checkbox', { name: /I verify this is an open-source project/ }))
}

describe('Submit page', () => {
  test('the guidelines gate shows all eight guidelines and leads to the form', async () => {
    render(<SubmitProject />)
    for (const g of GUIDELINES) expect(screen.getByText(g)).toBeInTheDocument()
    expect(screen.getByText('Please Note:')).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: /I Understand, Continue/ }))
    expect(screen.getByText('Project Details')).toBeInTheDocument()
  })

  test('an empty first step shows a linked error on Project Name', async () => {
    await openForm()
    await userEvent.click(screen.getByRole('button', { name: /^Continue/ }))
    const input = screen.getByLabelText('Project Name')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(document.getElementById(input.getAttribute('aria-describedby')!)).toHaveTextContent('Project name must be at least 3 characters.')
  })

  test('a non-repo GitHub URL shows the original error', async () => {
    await openForm()
    fireEvent.change(screen.getByLabelText('Repository Link'), { target: { value: 'github.com/user' } })
    await userEvent.click(screen.getByRole('button', { name: /^Continue/ }))
    expect(screen.getByText('Please enter a valid GitHub repository URL (e.g., https://github.com/owner/repo).')).toBeInTheDocument()
  })

  test('a network failure shows an inline alert, keeps values and re-enables submit', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline') }))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await fillToFinal()
    await userEvent.click(screen.getByRole('button', { name: /Launch Project/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong while submitting your project. Please try again.')
    expect(screen.getByLabelText('Lead Developer Name')).toHaveValue('Alice Dar')
    expect(screen.getByRole('button', { name: /Launch Project/ })).toBeEnabled()
  })

  test('a double click sends one request', async () => {
    let resolve!: (v: unknown) => void
    const f = vi.fn(() => new Promise(r => { resolve = r }))
    vi.stubGlobal('fetch', f)
    await fillToFinal()
    const btn = screen.getByRole('button', { name: /Launch Project/ })
    act(() => { fireEvent.click(btn); fireEvent.click(btn) })
    expect(f).toHaveBeenCalledTimes(1)
    await act(async () => resolve({ ok: true, json: async () => ({}) }))
    expect(await screen.findByText('Submission Successful!')).toBeInTheDocument()
  })

  test('Launch Project is a new button, not the Continue button retyped mid-click', async () => {
    await openForm()
    fireEvent.change(screen.getByLabelText('Project Name'), { target: { value: 'Koshur OCR' } })
    fireEvent.change(screen.getByLabelText('Repository Link'), { target: { value: 'https://github.com/a/koshur' } })
    fireEvent.change(screen.getByLabelText('Project Description'), { target: { value: 'Reads Kashmiri script from images.' } })
    await userEvent.click(screen.getByRole('button', { name: /^Continue/ }))
    const next = screen.getByRole('button', { name: /^Continue/ })
    await userEvent.click(next)
    expect(screen.getByRole('button', { name: /Launch Project/ })).not.toBe(next)
    expect(next).not.toBeInTheDocument()
  })

  test('a rejected step moves focus to the first invalid field', async () => {
    await openForm()
    await userEvent.click(screen.getByRole('button', { name: /^Continue/ }))
    expect(screen.getByLabelText('Project Name')).toHaveFocus()
  })

  test('a rejected launch moves focus to the field that failed', async () => {
    await fillToFinal()
    fireEvent.change(screen.getByLabelText('Contact Email'), { target: { value: 'nope' } })
    await userEvent.click(screen.getByRole('button', { name: /Launch Project/ }))
    expect(screen.getByLabelText('Contact Email')).toHaveFocus()
  })
})

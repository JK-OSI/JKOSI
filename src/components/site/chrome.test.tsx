import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test } from 'vitest'
import { routerPush } from '@/test/setup'
import Navbar from './Navbar'
import Footer from './Footer'

beforeEach(() => routerPush.mockClear())

describe('Navbar', () => {
  test('marks only the active link as current', () => {
    render(<Navbar active="submit" />)
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Submit' })).toHaveAttribute('aria-current', 'page')
    for (const name of ['Directory', 'About', 'Support']) {
      expect(within(nav).getByRole('link', { name })).not.toHaveAttribute('aria-current')
    }
  })

  test('search sends you to the directory with the query', async () => {
    render(<Navbar />)
    const box = screen.getAllByRole('searchbox')[0]
    await userEvent.type(box, 'koshur ocr{Enter}')
    expect(routerPush).toHaveBeenCalledWith('/projects?search=koshur%20ocr')
  })

  test('empty search goes to the directory', async () => {
    render(<Navbar />)
    await userEvent.type(screen.getAllByRole('searchbox')[0], '{Enter}')
    expect(routerPush).toHaveBeenCalledWith('/projects')
  })

  test('slash focuses search from the page body', () => {
    render(<Navbar />)
    fireEvent.keyDown(document.body, { key: '/' })
    expect(screen.getAllByRole('searchbox')[0]).toHaveFocus()
  })

  test('slash inside another input types a slash', async () => {
    render(
      <>
        <Navbar />
        <input aria-label="Other" />
      </>,
    )
    const other = screen.getByLabelText('Other')
    await userEvent.type(other, 'a/b')
    expect(other).toHaveFocus()
    expect(other).toHaveValue('a/b')
  })

  test('mobile menu opens, closes on Escape and returns focus', async () => {
    render(<Navbar />)
    const toggle = screen.getByRole('button', { name: 'Open menu' })
    await userEvent.click(toggle)
    const dialog = screen.getByRole('dialog', { name: 'Menu' })
    expect(dialog).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull()
    expect(toggle).toHaveFocus()
  })

  test('mobile menu closes when a link is clicked', async () => {
    render(<Navbar />)
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const dialog = screen.getByRole('dialog', { name: 'Menu' })
    await act(async () => {
      fireEvent.click(within(dialog).getByRole('link', { name: 'About' }))
    })
    expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull()
  })
})

describe('Footer', () => {
  test('keeps all original text', () => {
    render(<Footer />)
    for (const text of [
      'Jammu & Kashmir Open Source Initiative is a community-led non-profit focused on building local tech capacity through global standards.',
      'About Us', 'Guidelines', 'Privacy Policy', 'Contact Support', 'GitHub', 'Newsletter', 'Mentorship',
      'Terms', 'Cookies', 'Navigation', 'Ecosystem',
      '© 2024 Jammu & Kashmir Open Source Initiative. Empowering regional innovation through open collaboration.',
    ]) {
      expect(screen.getAllByText(text).length).toBeGreaterThan(0)
    }
  })

  test('links go where they should', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: 'Mentorship' })).toHaveAttribute('href', '/join')
    expect(screen.getByRole('link', { name: 'Newsletter' })).toHaveAttribute('href', '/#newsletter')
    expect(screen.getByRole('link', { name: 'About Us' })).toHaveAttribute('href', '/about')
  })
})

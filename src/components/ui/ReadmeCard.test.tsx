import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import ReadmeCard from './ReadmeCard'

test('renders markdown and resolves relative images against the raw base URL', () => {
  render(<ReadmeCard markdown={'# Title\n\n![x](img.png)'} rawBaseUrl="https://raw.githubusercontent.com/a/b/main" />)
  expect(screen.getByRole('heading', { level: 2, name: 'Title' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
  expect(screen.getByRole('img', { name: 'x' })).toHaveAttribute('src', 'https://raw.githubusercontent.com/a/b/main/img.png')
})

test('leaves absolute image URLs alone', () => {
  render(<ReadmeCard markdown={'![y](https://example.com/a.png)'} rawBaseUrl="https://raw.githubusercontent.com/a/b/main" />)
  expect(screen.getByRole('img', { name: 'y' })).toHaveAttribute('src', 'https://example.com/a.png')
})

test('shows the README.md tab', () => {
  render(<ReadmeCard markdown="hi" rawBaseUrl="" />)
  expect(screen.getByText('README.md')).toBeInTheDocument()
})

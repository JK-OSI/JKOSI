import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import Hero from './Hero'

test('the hero shows the 3D open source logo as one labelled image, drawn locally', () => {
  const { container } = render(<Hero />)
  const logo = screen.getByRole('img', { name: 'Open Source 3D Logo' })
  expect(logo.querySelectorAll('svg').length).toBeGreaterThan(10)
  expect(container.querySelector('img')).toBeNull()
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Open Source')
})

test('the logo stops moving under reduced motion', () => {
  render(<Hero />)
  const spinner = screen.getByRole('img', { name: 'Open Source 3D Logo' }).querySelector('.jk-logo3d')
  expect(spinner).toHaveClass('motion-reduce:animate-none')
})

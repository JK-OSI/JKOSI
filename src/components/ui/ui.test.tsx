import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { TextField } from './Field'
import Stepper from './Stepper'
import ProjectCard from './ProjectCard'
import Icon from './Icon'
import Button from './Button'
import StatusBadge from './StatusBadge'
import { toCardProject, type CardProject, type Repo } from '@/lib/types'

const baseProject: CardProject = {
  id: 'p1',
  name: 'Koshur OCR',
  description: 'Reads Kashmiri script.',
  category: 'AI',
  stars: 12,
  tags: ['python', 'ocr', 'ml', 'cv'],
  owner: 'someone',
}

describe('TextField', () => {
  test('links its error message to the input', () => {
    render(<TextField id="email" label="Email" error="Bad" />)
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', 'email-error')
    expect(document.getElementById('email-error')).toHaveTextContent('Bad')
  })

  test('has no error wiring when valid', () => {
    render(<TextField id="name" label="Name" />)
    const input = screen.getByLabelText('Name')
    expect(input).toHaveAttribute('aria-invalid', 'false')
    expect(input).not.toHaveAttribute('aria-describedby')
  })
})

describe('Stepper', () => {
  test('marks the current step', () => {
    render(<Stepper steps={['A', 'B', 'C']} current={2} />)
    expect(screen.getByRole('button', { name: /B/ })).toHaveAttribute('aria-current', 'step')
    expect(screen.getByRole('button', { name: /A/ })).not.toHaveAttribute('aria-current')
  })

  test('disables steps that are not enabled', () => {
    render(<Stepper steps={['A', 'B']} current={1} isEnabled={i => i === 1} onStepClick={() => {}} />)
    expect(screen.getByRole('button', { name: /B/ })).toBeDisabled()
  })
})

describe('ProjectCard', () => {
  test('omits empty description, tags and owner', () => {
    render(
      <ProjectCard
        linkLabel="View"
        project={{ ...baseProject, name: 'x'.repeat(60), description: '', tags: [], owner: null }}
      />,
    )
    expect(screen.getByRole('link')).toHaveAttribute('href', '/projects/p1')
    expect(screen.queryByTestId('project-description')).toBeNull()
    expect(screen.queryByTestId('project-tags')).toBeNull()
    expect(screen.queryByTestId('project-owner')).toBeNull()
  })

  test('shows at most three tags plus a remainder chip', () => {
    render(<ProjectCard linkLabel="Inspect" project={baseProject} />)
    const tags = screen.getByTestId('project-tags')
    expect(tags).toHaveTextContent('python')
    expect(tags).not.toHaveTextContent('cv')
    expect(tags).toHaveTextContent('+1')
  })

  test('falls back to initials when the avatar fails', () => {
    render(<ProjectCard linkLabel="View" project={baseProject} />)
    const img = screen.getByTestId('project-owner').querySelector('img')!
    fireEvent.error(img)
    expect(screen.getByTestId('project-owner').querySelector('img')).toBeNull()
    expect(screen.getByTestId('project-owner')).toHaveTextContent('SO')
  })
})

describe('Icon', () => {
  test('is decorative by default', () => {
    const { container } = render(<Icon name="star" />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  test('is labelled when given a label', () => {
    render(<Icon name="star" label="Stars" />)
    expect(screen.getByRole('img', { name: 'Stars' })).toBeInTheDocument()
  })
})

describe('Button', () => {
  test('renders a link when given href', () => {
    render(<Button href="/x">Go</Button>)
    expect(screen.getByRole('link', { name: 'Go' })).toHaveAttribute('href', '/x')
  })

  test('renders a button otherwise', () => {
    render(<Button>Go</Button>)
    expect(screen.getByRole('button', { name: 'Go' })).toBeInTheDocument()
  })
})

describe('StatusBadge', () => {
  test('shows its status text', () => {
    render(<StatusBadge status="approved" />)
    expect(screen.getByText('approved')).toBeInTheDocument()
  })
})

describe('toCardProject', () => {
  test('maps an API repo to card props', () => {
    const repo: Repo = {
      id: 'r1', name: 'N', url: 'https://github.com/a/b', description: null, stars: 3, commits: 0,
      category: 'Web', owner: { id: 'm1', githubUsername: 'alice' }, tags: [{ tag: 'ts' }],
      createdAt: '', updatedAt: '',
    }
    expect(toCardProject(repo)).toEqual({
      id: 'r1', name: 'N', description: '', category: 'Web', stars: 3, tags: ['ts'], owner: 'alice',
    })
  })
})

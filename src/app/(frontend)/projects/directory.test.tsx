import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import ProjectsClient, { type Project } from './ProjectsClient'

const p = (id: string, category: string, tags: string[] = []): Project => ({
  id, name: `Project ${id}`, desc: `About ${id}`, repo: `https://github.com/a/${id}`, category,
  author: 'alice', stars: 1, commits: 0, tags,
})

const PROJECTS = [p('a', 'Web', ['react']), p('b', 'IoT', ['esp32']), p('c', 'Web', ['vue'])]

describe('Project directory', () => {
  test('has one h1, the original heading', () => {
    render(<ProjectsClient initialProjects={PROJECTS} />)
    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]).toHaveTextContent('Project Directory')
  })

  test('category chip filters and updates the count', async () => {
    render(<ProjectsClient initialProjects={PROJECTS} />)
    expect(screen.getByText('3 projects')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'IoT' }))
    expect(screen.getByRole('button', { name: 'IoT' })).toHaveAttribute('aria-pressed', 'true')
    const list = screen.getByRole('list', { name: 'Projects' })
    expect(list.children).toHaveLength(1)
    expect(screen.getByText('1 projects')).toBeInTheDocument()
  })

  test('searching by tag finds the project', async () => {
    render(<ProjectsClient initialProjects={PROJECTS} />)
    await userEvent.type(screen.getByLabelText('Search by repository name, tech stack, or author'), 'esp32')
    const list = screen.getByRole('list', { name: 'Projects' })
    expect(list.children).toHaveLength(1)
    expect(within(list).getByText('Project b')).toBeInTheDocument()
  })

  test('no match shows the original empty state', async () => {
    render(<ProjectsClient initialProjects={PROJECTS} />)
    await userEvent.type(screen.getByLabelText('Search by repository name, tech stack, or author'), 'zzzz')
    expect(screen.getByText('No Projects Match')).toBeInTheDocument()
    expect(screen.getByText(/No repositories match your active category or search string/)).toBeInTheDocument()
  })

  test('cards link to the project page with Inspect', () => {
    render(<ProjectsClient initialProjects={PROJECTS} />)
    const list = screen.getByRole('list', { name: 'Projects' })
    expect(within(list).getAllByRole('link')[0]).toHaveAttribute('href', '/projects/a')
    expect(within(list).getAllByText('Inspect')).toHaveLength(3)
  })
})

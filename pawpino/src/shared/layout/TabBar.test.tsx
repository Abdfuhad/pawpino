import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { TabBar } from './TabBar'

it('marks the current tab with aria-current', () => {
  render(
    <MemoryRouter initialEntries={['/health']}>
      <TabBar />
    </MemoryRouter>,
  )
  expect(screen.getByRole('link', { name: 'Health' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getAllByRole('link')).toHaveLength(4)
})

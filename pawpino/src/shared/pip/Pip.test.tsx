import { render, screen } from '@testing-library/react'
import { Pip } from './Pip'

it.each(['hello', 'yum', 'walk', 'resting', 'done', 'ding'] as const)(
  'renders pose %s with an accessible label',
  (pose) => {
    render(<Pip pose={pose} />)
    expect(screen.getByRole('img')).toHaveAccessibleName(/Pip/)
  },
)

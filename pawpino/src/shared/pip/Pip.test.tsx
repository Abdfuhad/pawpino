import { render, screen } from '@testing-library/react'
import { Pip } from './Pip'
import { pipKindFor, setPipSpecies } from './species'

it.each(['hello', 'yum', 'walk', 'resting', 'done', 'ding'] as const)(
  'renders pose %s with an accessible label',
  (pose) => {
    render(<Pip pose={pose} />)
    expect(screen.getByRole('img')).toHaveAccessibleName(/Pip/)
  },
)

it('draws a cat when asked: pointed ears and whiskers, no dog ears', () => {
  const { container } = render(<Pip pose="hello" species="cat" />)
  expect(container.querySelectorAll('polygon').length).toBeGreaterThanOrEqual(4)
  expect(container.querySelector('ellipse[fill="#C97A2B"]')).toBeNull()
})

it('draws the dog by default, with floppy ears', () => {
  const { container } = render(<Pip pose="hello" species="dog" />)
  expect(container.querySelector('ellipse[fill="#C97A2B"]')).not.toBeNull()
})

it('follows the species the app has set, unless one is passed', () => {
  setPipSpecies('cat')
  const { container } = render(<Pip pose="yum" />)
  expect(container.querySelector('ellipse[fill="#C97A2B"]')).toBeNull()
  setPipSpecies('dog')
  localStorage.clear()
})

it.each(['rabbit', 'hamster', 'guinea', 'parrot', 'other'] as const)('draws a distinct %s with no dog ears', (species) => {
  const { container } = render(<Pip pose="hello" species={species} />)
  expect(container.querySelector('ellipse[fill="#C97A2B"]')).toBeNull()
})

it('picks the Pip from an other pet\'s saved type', () => {
  expect(pipKindFor('other', 'Rabbit · Holland Lop')).toBe('rabbit')
  expect(pipKindFor('other', 'Guinea pigs')).toBe('guinea')
  expect(pipKindFor('other', 'Axolotl')).toBe('other')
  expect(pipKindFor('other', null)).toBe('other')
  expect(pipKindFor('cat', 'Rabbit')).toBe('cat')
})

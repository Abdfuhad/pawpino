import { render } from '@testing-library/react'
import { setPipSpecies } from '@/shared/pip/species'
import { taskIconKey, TaskIcon } from './icons'

it('picks an icon by kind, then by keywords in the title', () => {
  expect(taskIconKey('walk', 'Evening walk')).toBe('walk')
  expect(taskIconKey('meal', 'Lunch')).toBe('meal')
  expect(taskIconKey('medicine', 'Flea tablet')).toBe('pill')
  expect(taskIconKey('custom', 'Bath')).toBe('bath')
  expect(taskIconKey('custom', 'Grooming')).toBe('groom')
  expect(taskIconKey('custom', 'Playtime')).toBe('play')
  expect(taskIconKey('custom', 'Training')).toBe('train')
  expect(taskIconKey('custom', 'Anything else')).toBe('paw')
})

it('the meal bowl holds a bone for dogs and a fish for cats', () => {
  localStorage.clear()
  const dog = render(<TaskIcon kind="meal" />).container.innerHTML
  setPipSpecies('cat')
  const cat = render(<TaskIcon kind="meal" />).container.innerHTML
  localStorage.clear()
  expect(dog).not.toEqual(cat)
})

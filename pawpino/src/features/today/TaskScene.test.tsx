import { render, screen } from '@testing-library/react'
import { sceneFor, TaskScene } from './TaskScene'

it('maps task kinds and title keywords to a pose and prop', () => {
  expect(sceneFor({ kind: 'walk', title: 'Evening walk' })).toEqual({ pose: 'walk', prop: null })
  expect(sceneFor({ kind: 'meal', title: 'Lunch' })).toEqual({ pose: 'yum', prop: null })
  expect(sceneFor({ kind: 'medicine', title: 'Flea tablet' }).prop).toBe('pill')
  expect(sceneFor({ kind: 'custom', title: 'Bath' }).prop).toBe('bubbles')
  expect(sceneFor({ kind: 'custom', title: 'Playtime' }).prop).toBe('ball')
  expect(sceneFor({ kind: 'custom', title: 'Training' }).pose).toBe('ding')
  expect(sceneFor({ kind: 'custom', title: 'Something else' })).toEqual({ pose: 'hello', prop: null })
})

it('renders Pip in the pose for the task', () => {
  render(<TaskScene task={{ kind: 'meal', title: 'Breakfast' }} />)
  expect(screen.getByRole('img', { name: 'Pip eating from a bowl' })).toBeInTheDocument()
})

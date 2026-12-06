import { fireEvent, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { useActivePet } from '@/features/pets/usePets'
import { renderWithRouter } from '@/test/render'
import { CareCardPage } from './CareCardPage'
import { useMaterializeDraft } from './useMaterializeDraft'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn() }))
vi.mock('./useMaterializeDraft', () => ({ useMaterializeDraft: vi.fn() }))
vi.mock('@/features/pets/petsApi', () => ({ uploadPetPhoto: vi.fn() }))

const pet = { id: 'p1', name: 'Buddy', species: 'dog', sex: 'male', age_band: '1_3', breed: 'Labrador', photo_url: null, meals_per_day: 2, walk_goal_min: 30 }

it('shows the fresh card and goes to Today', () => {
  vi.mocked(useMaterializeDraft).mockReturnValue({ status: 'done', error: null } as never)
  vi.mocked(useActivePet).mockReturnValue({ pet, pets: [pet], isLoading: false, setActivePetId: vi.fn() } as never)
  renderWithRouter(<Routes><Route path="/setup/card" element={<CareCardPage />} /><Route path="/today" element={<p>today</p>} /></Routes>, { route: '/setup/card' })
  expect(screen.getByText('2x a day')).toBeInTheDocument()
  expect(screen.getByText('30 min')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Go to Buddy's day/ }))
  expect(screen.getByText('today')).toBeInTheDocument()
})

it('shows the materialize error', () => {
  vi.mocked(useMaterializeDraft).mockReturnValue({ status: 'error', error: 'Could not save Buddy' } as never)
  vi.mocked(useActivePet).mockReturnValue({ pet: undefined, pets: [], isLoading: false, setActivePetId: vi.fn() } as never)
  renderWithRouter(<CareCardPage />)
  expect(screen.getByRole('alert')).toHaveTextContent('Could not save Buddy')
})

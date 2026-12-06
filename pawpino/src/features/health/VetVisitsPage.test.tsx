import { fireEvent, screen } from '@testing-library/react'
import { useActivePet } from '@/features/pets/usePets'
import { renderWithRouter } from '@/test/render'
import { useSaveVisit, useVisits } from './useHealth'
import { VetVisitsPage } from './VetVisitsPage'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn() }))
vi.mock('./useHealth', () => ({ useVisits: vi.fn(), useSaveVisit: vi.fn() }))

const mutate = vi.fn()
beforeEach(() => {
  vi.setSystemTime(new Date(2026, 11, 6, 12))
  vi.mocked(useActivePet).mockReturnValue({ pet: { id: 'p1', name: 'Buddy' } } as never)
  vi.mocked(useSaveVisit).mockReturnValue({ mutate, isPending: false } as never)
})
afterEach(() => vi.useRealTimers())

it('shows next and past visits and reschedules', () => {
  vi.mocked(useVisits).mockReturnValue({ data: [
    { id: 'a', title: 'Rabies shot', vet_name: 'Dr. Rao', clinic: 'Happy Paws', at: '2026-12-10T10:00:00.000Z' },
    { id: 'b', title: 'Check-up', vet_name: null, clinic: null, at: '2026-11-01T10:00:00.000Z' },
  ] } as never)
  renderWithRouter(<VetVisitsPage />)
  expect(screen.getByText('Rabies shot with Dr. Rao')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Directions' })).toHaveAttribute('href', expect.stringContaining('Happy%20Paws'))
  expect(screen.getByText('Past visits')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Reschedule' }))
  expect(screen.getByText('Reschedule visit')).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('What for?'), { target: { value: 'Rabies booster' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  expect(mutate).toHaveBeenCalledWith({ id: 'a', visit: expect.objectContaining({ title: 'Rabies booster', clinic: 'Happy Paws' }) }, expect.anything())
})

it('adds a visit from the empty state', () => {
  vi.mocked(useVisits).mockReturnValue({ data: [] } as never)
  renderWithRouter(<VetVisitsPage />)
  expect(screen.getByText('Nothing booked yet')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Add a visit/ }))
  const add = screen.getByRole('button', { name: 'Add visit' })
  expect(add).toBeDisabled()
  fireEvent.change(screen.getByLabelText('What for?'), { target: { value: 'Teeth' } })
  fireEvent.change(screen.getByLabelText('When'), { target: { value: '2026-12-20T09:30' } })
  fireEvent.click(add)
  expect(mutate).toHaveBeenCalledWith({ id: undefined, visit: expect.objectContaining({ title: 'Teeth', vet_name: null }) }, expect.anything())
})

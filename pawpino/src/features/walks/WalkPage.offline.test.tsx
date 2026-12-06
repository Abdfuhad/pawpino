import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { useActivePet } from '@/features/pets/usePets'
import { renderWithRouter } from '@/test/render'
import { getActiveWalk, startWalk } from './activeWalkStore'
import { saveWalk } from './walksApi'
import { WalkPage } from './WalkPage'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn(), usePets: vi.fn() }))
vi.mock('./walksApi', () => ({ saveWalk: vi.fn() }))
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

const pet = { id: 'p1', name: 'Buddy', walk_goal_min: 30 }

it('keeps the walk and stays on the page when saving fails, so nothing is lost', async () => {
  localStorage.clear()
  startWalk('p1')
  vi.mocked(useActivePet).mockReturnValue({ pet, pets: [pet], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(saveWalk).mockRejectedValue(new TypeError('Failed to fetch'))
  renderWithRouter(<Routes><Route path="/walk" element={<WalkPage />} /><Route path="/today" element={<p>today page</p>} /></Routes>, { route: '/walk' })
  await userEvent.click(screen.getByRole('button', { name: 'End walk' }))
  await waitFor(() => expect(toast.error).toHaveBeenCalled())
  expect(getActiveWalk()?.petId).toBe('p1')
  expect(screen.queryByText('today page')).toBeNull()
  expect(screen.getByRole('button', { name: 'End walk' })).toBeInTheDocument()
})

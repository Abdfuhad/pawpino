import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { renderWithRouter } from '@/test/render'
import { useActivePet } from '@/features/pets/usePets'
import { getActiveWalk, startWalk } from './activeWalkStore'
import { saveWalk } from './walksApi'
import { WalkPage } from './WalkPage'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn(), usePets: vi.fn() }))
vi.mock('./walksApi', () => ({ saveWalk: vi.fn() }))

const pet = { id: 'p1', name: 'Buddy', walk_goal_min: 30 }

function render(route = '/walk') {
  vi.mocked(useActivePet).mockReturnValue({ pet, pets: [pet], isLoading: false, setActivePetId: vi.fn() } as never)
  renderWithRouter(
    <Routes>
      <Route path="/walk" element={<WalkPage />} />
      <Route path="/walk/done/:walkId" element={<p>done page</p>} />
      <Route path="/today" element={<p>today page</p>} />
    </Routes>,
    { route },
  )
}

beforeEach(() => { localStorage.clear(); vi.mocked(saveWalk).mockReset() })

it('starts a walk on arrival and shows the goal from the pet', () => {
  render()
  expect(getActiveWalk()?.petId).toBe('p1')
  expect(screen.getByText('of your 30 min goal')).toBeInTheDocument()
  expect(screen.getByText('About 30 min to go')).toBeInTheDocument()
  expect(screen.getByRole('timer')).toHaveTextContent('00:00')
})

it('logging a potty stop increments Stops', async () => {
  startWalk('p1')
  render()
  await userEvent.click(screen.getByRole('button', { name: 'Potty stop' }))
  expect(screen.getByLabelText('Stops')).toHaveTextContent('1')
})

it('End walk saves and navigates to the summary', async () => {
  startWalk('p1')
  vi.mocked(saveWalk).mockResolvedValue({ id: 'w1' } as never)
  render()
  await userEvent.click(screen.getByRole('button', { name: 'End walk' }))
  expect(saveWalk).toHaveBeenCalledWith(expect.objectContaining({ petId: 'p1' }), expect.any(Number))
  expect(await screen.findByText('done page')).toBeInTheDocument()
  expect(getActiveWalk()).toBeNull()
})

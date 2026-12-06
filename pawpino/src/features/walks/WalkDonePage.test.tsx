import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { renderWithRouter } from '@/test/render'
import { useActivePet } from '@/features/pets/usePets'
import { useStreak } from '@/features/streak/useStreak'
import { useTodayTasks } from '@/features/today/useTodayTasks'
import { WalkDonePage } from './WalkDonePage'
import { fetchWalk, updateWalkNote } from './walksApi'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn(), usePets: vi.fn() }))
vi.mock('@/features/streak/useStreak', () => ({ useStreak: vi.fn() }))
vi.mock('@/features/today/useTodayTasks', () => ({ useTodayTasks: vi.fn() }))
vi.mock('./walksApi', () => ({ fetchWalk: vi.fn(), updateWalkNote: vi.fn() }))
vi.mock('@/shared/ui/react-bits/CountUp', () => ({ default: ({ to, suffix = '' }: { to: number; suffix?: string }) => <span>{to}{suffix}</span> }))

const walk = { id: 'w1', pet_id: 'p1', duration_s: 31 * 60, distance_m: 1800, stops: 2, note: null }

beforeEach(() => {
  vi.mocked(useActivePet).mockReturnValue({ pet: { id: 'p1', name: 'Buddy', walk_goal_min: 30 }, pets: [], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(useStreak).mockReturnValue({ current: 4, best: 9, week: [], month: new Set() } as never)
  vi.mocked(useTodayTasks).mockReturnValue({ data: [{ id: 't1', kind: 'meal', title: 'Breakfast', scheduled_time: '09:15:00', log: null }] } as never)
  vi.mocked(fetchWalk).mockResolvedValue(walk as never)
  vi.mocked(updateWalkNote).mockResolvedValue(undefined)
})

it('shows the summary, streak and what is up next', async () => {
  renderWithRouter(<Routes><Route path="/walk/done/:walkId" element={<WalkDonePage />} /></Routes>, { route: '/walk/done/w1' })
  expect(await screen.findByRole('heading', { name: 'Great walk, Buddy!' })).toBeInTheDocument()
  expect(screen.getByText('31 minutes, 1.8 km. Tail wagging all the way.')).toBeInTheDocument()
  expect(screen.getByText('4 day streak')).toBeInTheDocument()
  expect(screen.getByText('Breakfast, 9:15 am')).toBeInTheDocument()
})

it('saves a note', async () => {
  renderWithRouter(<Routes><Route path="/walk/done/:walkId" element={<WalkDonePage />} /></Routes>, { route: '/walk/done/w1' })
  await screen.findByRole('heading', { name: 'Great walk, Buddy!' })
  await userEvent.click(screen.getByRole('button', { name: 'Add a note or photo' }))
  await userEvent.type(screen.getByLabelText('Note'), 'Met a corgi')
  await userEvent.click(screen.getByRole('button', { name: 'Save note' }))
  expect(updateWalkNote).toHaveBeenCalledWith('w1', 'Met a corgi')
})

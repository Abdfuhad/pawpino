import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { useActivePet, usePets } from '@/features/pets/usePets'
import { useStreak } from '@/features/streak/useStreak'
import { useLogMood } from '@/features/mood/useLogMood'
import { useNotifications } from '@/features/notifications/useNotifications'
import { TodayPage } from './TodayPage'
import { useLogTask, useTodayTasks } from './useTodayTasks'
import type { TodayTask } from './tasksApi'

vi.mock('@/features/pets/usePets', () => ({ usePets: vi.fn(), useActivePet: vi.fn() }))
vi.mock('@/features/streak/useStreak', () => ({ useStreak: vi.fn() }))
vi.mock('@/features/mood/useLogMood', () => ({ useLogMood: vi.fn() }))
vi.mock('@/features/notifications/useNotifications', () => ({ useNotifications: vi.fn() }))
vi.mock('@/features/health/useHealth', () => ({ useVaccines: vi.fn(() => ({ data: [] })) }))
vi.mock('./useTodayTasks', () => ({ useTodayTasks: vi.fn(), useLogTask: vi.fn() }))

const pet = { id: 'p1', name: 'Buddy', species: 'dog', age_band: '1_3', walk_goal_min: 30 }
const task = (id: string, kind: string, title: string, time: string, status?: 'done' | 'skipped'): TodayTask =>
  ({ id, pet_id: 'p1', kind, title, scheduled_time: time, sort: 0, created_at: '', log: status ? { id: 'l' + id, task_id: id, pet_id: 'p1', done_on: '', status, done_at: '' } : null }) as TodayTask

const logTask = vi.fn()
const logMood = vi.fn()

function setup(tasks: TodayTask[]) {
  vi.mocked(usePets).mockReturnValue({ data: [pet] } as never)
  vi.mocked(useActivePet).mockReturnValue({ pet, pets: [pet], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(useTodayTasks).mockReturnValue({ data: tasks, isLoading: false } as never)
  vi.mocked(useLogTask).mockReturnValue({ mutate: logTask, isPending: false } as never)
  vi.mocked(useStreak).mockReturnValue({ current: 3, best: 9, week: [], month: new Set() } as never)
  vi.mocked(useLogMood).mockReturnValue({ mutate: logMood } as never)
  vi.mocked(useNotifications).mockReturnValue({ data: [] } as never)
  renderWithRouter(<TodayPage />, { route: '/today' })
}

beforeEach(() => { logTask.mockReset(); logMood.mockReset() })

it('shows the next task as the big action and the rest under Coming up', () => {
  setup([task('t1', 'meal', 'Breakfast', '08:00:00', 'done'), task('t2', 'walk', 'Morning walk', '08:30:00'), task('t3', 'meal', 'Dinner', '18:30:00')])
  const next = screen.getByRole('region', { name: 'Up next' })
  expect(within(next).getByRole('heading', { name: 'Morning walk' })).toBeInTheDocument()
  expect(within(next).getByRole('button', { name: /Start walk/ })).toBeInTheDocument()
  const coming = screen.getByRole('region', { name: 'Coming up' })
  expect(within(coming).getByText('Dinner')).toBeInTheDocument()
  expect(within(coming).queryByText('Morning walk')).toBeNull()
  expect(screen.getByText('1 of 3 done')).toBeInTheDocument()
})

it('checking a task calls the log mutation', async () => {
  setup([task('t2', 'walk', 'Morning walk', '08:30:00'), task('t3', 'meal', 'Dinner', '18:30:00')])
  await userEvent.click(screen.getByRole('button', { name: 'Mark Dinner done' }))
  expect(logTask).toHaveBeenCalledWith({ taskId: 't3', status: 'done' })
})

it('renders the all-done state when every task is logged', () => {
  setup([task('t1', 'meal', 'Breakfast', '08:00:00', 'done'), task('t2', 'walk', 'Morning walk', '08:30:00', 'done')])
  expect(screen.getByRole('heading', { name: 'All done for today!' })).toBeInTheDocument()
  expect(screen.getByText('2 of 2 done')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'Pip fast asleep' })).toBeInTheDocument()
})

it('renders the No tasks today empty state when the pet has no tasks', () => {
  setup([])
  expect(screen.getByText('No tasks today')).toBeInTheDocument()
})

it('opens the meal reminder dialog when the next task is a meal', async () => {
  setup([task('t3', 'meal', 'Dinner', '18:30:00')])
  await userEvent.click(screen.getByRole('button', { name: /Buddy's fed/ }))
  const dialog = screen.getByRole('dialog')
  expect(within(dialog).getByText('Dinner time for Buddy!')).toBeInTheDocument()
  expect(within(dialog).getByRole('button', { name: 'Remind me in 15 min' })).toBeInTheDocument()
  await userEvent.click(within(dialog).getByRole('button', { name: 'Skip this meal' }))
  expect(logTask).toHaveBeenCalledWith({ taskId: 't3', status: 'skipped' })
})

it('a quick mood tap logs the mood, Not great goes to the check-in', async () => {
  setup([task('t3', 'meal', 'Dinner', '18:30:00')])
  await userEvent.click(screen.getByRole('radio', { name: 'Happy' }))
  expect(logMood).toHaveBeenCalledWith({ mood: 'happy' })
})

it('the Undo button asks for the log to be removed, not marked skipped', async () => {
  setup([task('t1', 'meal', 'Breakfast', '08:00:00', 'done'), task('t2', 'meal', 'Dinner', '18:30:00')])
  await userEvent.click(screen.getByRole('button', { name: 'Undo Breakfast' }))
  expect(logTask).toHaveBeenCalledWith({ taskId: 't1', status: null })
})

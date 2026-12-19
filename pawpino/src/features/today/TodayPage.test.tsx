import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { useActivePet, usePets } from '@/features/pets/usePets'
import { useStreak } from '@/features/streak/useStreak'
import { useNotifications } from '@/features/notifications/useNotifications'
import { TodayPage } from './TodayPage'
import { useAddTask, useLogTask, useRemoveTask, useTodayTasks } from './useTodayTasks'
import type { TodayTask } from './tasksApi'

vi.mock('@/features/pets/usePets', () => ({ usePets: vi.fn(), useActivePet: vi.fn() }))
vi.mock('@/features/streak/useStreak', () => ({ useStreak: vi.fn() }))
vi.mock('@/features/notifications/useNotifications', () => ({ useNotifications: vi.fn() }))
vi.mock('@/features/health/useHealth', () => ({ useVaccines: vi.fn(() => ({ data: [] })), useVisits: vi.fn(() => ({ data: [] })), useDocuments: vi.fn(() => ({ data: [] })), useAddDocument: vi.fn(() => ({ mutate: vi.fn(), isPending: false })) }))
vi.mock('./useTodayTasks', () => ({ useTodayTasks: vi.fn(), useLogTask: vi.fn(), useAddTask: vi.fn(() => ({ mutate: vi.fn(), isPending: false })), useRemoveTask: vi.fn(() => ({ mutate: vi.fn(), isPending: false })) }))

const pet = { id: 'p1', name: 'Buddy', species: 'dog', age_band: '1_3', walk_goal_min: 30 }
const task = (id: string, kind: string, title: string, time: string, status?: 'done' | 'skipped'): TodayTask =>
  ({ id, pet_id: 'p1', kind, title, scheduled_time: time, sort: 0, created_at: '', log: status ? { id: 'l' + id, task_id: id, pet_id: 'p1', done_on: '', status, done_at: '' } : null }) as TodayTask

const logTask = vi.fn()

function setup(tasks: TodayTask[]) {
  vi.mocked(usePets).mockReturnValue({ data: [pet] } as never)
  vi.mocked(useActivePet).mockReturnValue({ pet, pets: [pet], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(useTodayTasks).mockReturnValue({ data: tasks, isLoading: false } as never)
  vi.mocked(useLogTask).mockReturnValue({ mutate: logTask, isPending: false } as never)
  vi.mocked(useStreak).mockReturnValue({ current: 3, best: 9, week: [], month: new Set() } as never)
  vi.mocked(useNotifications).mockReturnValue({ data: [] } as never)
  renderWithRouter(<TodayPage />, { route: '/today' })
}

beforeEach(() => { logTask.mockReset() })

it('shows the next task in the yellow card and again in Coming up, with finished tasks under Completed', () => {
  setup([task('t1', 'meal', 'Breakfast', '08:00:00', 'done'), task('t2', 'walk', 'Morning walk', '08:30:00'), task('t3', 'meal', 'Dinner', '18:30:00')])
  const next = screen.getByRole('region', { name: 'Up next' })
  expect(within(next).getByRole('heading', { name: 'Morning walk' })).toBeInTheDocument()
  expect(within(next).getByRole('button', { name: /Start walk/ })).toBeInTheDocument()
  const coming = screen.getByRole('region', { name: 'Coming up' })
  expect(within(coming).getByText('Dinner')).toBeInTheDocument()
  expect(within(coming).getByText('Morning walk')).toBeInTheDocument()
  expect(within(coming).queryByText('Breakfast')).toBeNull()
  const completed = screen.getByRole('region', { name: 'Completed' })
  expect(within(completed).getByText('Breakfast')).toBeInTheDocument()
  expect(screen.queryByText(/feeling/)).toBeNull()
  expect(screen.getByText('1 of 3 done')).toBeInTheDocument()
})

it('checking a task calls the log mutation', async () => {
  setup([task('t2', 'walk', 'Morning walk', '08:30:00'), task('t3', 'meal', 'Dinner', '18:30:00')])
  await userEvent.click(screen.getByRole('button', { name: 'Mark Dinner done' }))
  expect(logTask).toHaveBeenCalledWith({ taskId: 't3', status: 'done' })
})

it('when every task is handled, a green all-done card replaces the yellow one and the lists stay', () => {
  setup([task('t1', 'meal', 'Breakfast', '08:00:00', 'done'), task('t2', 'walk', 'Morning walk', '08:30:00', 'done')])
  const card = screen.getByRole('region', { name: 'All done' })
  expect(within(card).getByRole('heading', { name: 'All done for today!' })).toBeInTheDocument()
  expect(within(card).getByText('2 of 2 done')).toBeInTheDocument()
  expect(card).toHaveClass('bg-green')
  expect(within(card).getByRole('img', { name: 'Pip celebrating in a party hat' })).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Up next' })).toBeNull()
  expect(within(screen.getByRole('region', { name: 'Completed' })).getByText('Morning walk')).toBeInTheDocument()
  expect(screen.getByText('0 left')).toBeInTheDocument() // only the vaccine nudge remains under Coming up
  expect(screen.getByRole('button', { name: '+ Add a task' })).toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Tips for today' })).toBeInTheDocument()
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

it('the Undo button asks for the log to be removed, not marked skipped', async () => {
  setup([task('t1', 'meal', 'Breakfast', '08:00:00', 'done'), task('t2', 'meal', 'Dinner', '18:30:00')])
  await userEvent.click(screen.getByRole('button', { name: 'Undo Breakfast' }))
  expect(logTask).toHaveBeenCalledWith({ taskId: 't1', status: null })
})

it('adding a task from the empty state: pick a meal keyword, save for this pet', async () => {
  const mutate = vi.fn()
  vi.mocked(useAddTask).mockReturnValue({ mutate, isPending: false } as never)
  setup([])
  await userEvent.click(screen.getByRole('button', { name: 'Add a task' }))
  await userEvent.click(screen.getByLabelText('What?'))
  await userEvent.click(screen.getByRole('option', { name: /Lunch/ }))
  expect(screen.getByLabelText('What?')).toHaveValue('Lunch')
  await userEvent.click(screen.getByRole('button', { name: 'Add task' }))
  expect(mutate).toHaveBeenCalledWith({ title: 'Lunch', kind: 'meal', time: '13:00' }, expect.anything())
})

it('shows the load error instead of "No tasks today" when fetching tasks fails', () => {
  setup([])
  vi.mocked(useTodayTasks).mockReturnValue({ data: undefined, isLoading: false, error: new Error('boom'), refetch: vi.fn() } as never)
  renderWithRouter(<TodayPage />, { route: '/today' })
  expect(screen.getByText("Couldn't load tasks")).toBeInTheDocument()
  expect(screen.getByText('boom')).toBeInTheDocument()
})

it('the yellow card button is named after a custom task and marks it done', async () => {
  setup([task('t5', 'custom', 'brushing', '12:45:00')])
  const next = screen.getByRole('region', { name: 'Up next' })
  await userEvent.click(within(next).getByRole('button', { name: 'Buddy brushed!' }))
  expect(logTask).toHaveBeenCalledWith({ taskId: 't5', status: 'done' })
})

it('shows up to three tips for the pet under the task lists', () => {
  setup([task('t2', 'walk', 'Morning walk', '08:30:00')])
  const tips = screen.getByRole('region', { name: 'Tips for today' })
  expect(within(tips).getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/tips/')).length).toBeGreaterThanOrEqual(1)
  expect(within(tips).getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/tips/')).length).toBeLessThanOrEqual(3)
})

it('removes a task after confirming', async () => {
  const mutate = vi.fn()
  vi.mocked(useRemoveTask).mockReturnValue({ mutate, isPending: false } as never)
  setup([task('t3', 'meal', 'Dinner', '18:30:00')])
  const coming = screen.getByRole('region', { name: 'Coming up' })
  await userEvent.click(within(coming).getByRole('button', { name: 'Remove Dinner' }))
  await userEvent.click(screen.getByRole('button', { name: 'Remove task' }))
  expect(mutate).toHaveBeenCalledWith('t3', expect.anything())
})

import { screen } from '@testing-library/react'
import { useNotifications } from '@/features/notifications/useNotifications'
import { useActivePet, usePets } from '@/features/pets/usePets'
import { useStreak } from '@/features/streak/useStreak'
import { renderWithRouter } from '@/test/render'
import { TodayPage } from './TodayPage'
import { useLogTask, useTodayTasks } from './useTodayTasks'

vi.mock('@/features/pets/usePets', () => ({ usePets: vi.fn(), useActivePet: vi.fn() }))
vi.mock('@/features/streak/useStreak', () => ({ useStreak: vi.fn() }))
vi.mock('@/features/notifications/useNotifications', () => ({ useNotifications: vi.fn() }))
vi.mock('@/features/notifications/useSyncNotifications', () => ({ useSyncNotifications: vi.fn() }))
vi.mock('@/features/health/useHealth', () => ({ useVaccines: vi.fn(() => ({ data: [] })), useVisits: vi.fn(() => ({ data: [] })), useDocuments: vi.fn(() => ({ data: [] })), useAddDocument: vi.fn(() => ({ mutate: vi.fn(), isPending: false })) }))
vi.mock('./useTodayTasks', () => ({ useTodayTasks: vi.fn(), useLogTask: vi.fn(), useAddTask: vi.fn(() => ({ mutate: vi.fn(), isPending: false })), useRemoveTask: vi.fn(() => ({ mutate: vi.fn(), isPending: false })) }))

beforeEach(() => {
  vi.mocked(usePets).mockReturnValue({ data: undefined } as never)
  vi.mocked(useTodayTasks).mockReturnValue({ data: undefined, isLoading: false } as never)
  vi.mocked(useLogTask).mockReturnValue({ mutate: vi.fn() } as never)
  vi.mocked(useStreak).mockReturnValue({ current: 0, best: 0, week: [], month: new Set() } as never)
  vi.mocked(useNotifications).mockReturnValue({ data: [] } as never)
})

it('opening the app offline with nothing cached shows the offline state, not "No pets yet"', () => {
  vi.mocked(useActivePet).mockReturnValue({ pet: undefined, pets: [], isLoading: false, isOffline: true, setActivePetId: vi.fn() } as never)
  renderWithRouter(<TodayPage />, { route: '/today' })
  expect(screen.getByText("You're offline")).toBeInTheDocument()
  expect(screen.queryByText('No pets yet')).toBeNull()
})

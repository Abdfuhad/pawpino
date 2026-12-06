import { renderHook, waitFor } from '@testing-library/react'
import { useSession } from '@/features/auth/useSession'
import { useVaccines } from '@/features/health/useHealth'
import { useActivePet } from '@/features/pets/usePets'
import { useStreak } from '@/features/streak/useStreak'
import { hookWrapper } from '@/test/render'
import { insertNotifications } from './notificationsApi'
import { useNotifications } from './useNotifications'
import { useSyncNotifications } from './useSyncNotifications'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))
vi.mock('@/features/health/useHealth', () => ({ useVaccines: vi.fn() }))
vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn() }))
vi.mock('@/features/streak/useStreak', () => ({ useStreak: vi.fn() }))
vi.mock('./useNotifications', () => ({ useNotifications: vi.fn() }))
vi.mock('./notificationsApi', () => ({ insertNotifications: vi.fn().mockResolvedValue(undefined) }))

it('inserts generated notices once for the pet', async () => {
  vi.mocked(useSession).mockReturnValue({ session: { user: { id: 'u1' } }, loading: false } as never)
  vi.mocked(useActivePet).mockReturnValue({ pets: [{ id: 'p1', name: 'Buddy' }] } as never)
  vi.mocked(useVaccines).mockReturnValue({ data: [] } as never)
  vi.mocked(useStreak).mockReturnValue({ current: 4, ready: true } as never)
  vi.mocked(useNotifications).mockReturnValue({ data: [] } as never)
  const wrapper = hookWrapper()
  const h = renderHook(() => useSyncNotifications('p1'), { wrapper })
  await waitFor(() => expect(insertNotifications).toHaveBeenCalledWith('u1', [expect.objectContaining({ kind: 'streak', title: '4 day streak!' })]))
  h.rerender()
  renderHook(() => useSyncNotifications('p1'), { wrapper })
  expect(insertNotifications).toHaveBeenCalledTimes(1)
})

import { renderHook, waitFor } from '@testing-library/react'
import { useSession } from '@/features/auth/useSession'
import { useVaccines } from '@/features/health/useHealth'
import { useActivePet } from '@/features/pets/usePets'
import { useStreak } from '@/features/streak/useStreak'
import { hookWrapper } from '@/test/render'
import { generateNotifications } from './generate'
import { insertNotifications } from './notificationsApi'
import { useNotifications } from './useNotifications'
import { useSyncNotifications } from './useSyncNotifications'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))
vi.mock('@/features/health/useHealth', () => ({ useVaccines: vi.fn() }))
vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn() }))
vi.mock('@/features/streak/useStreak', () => ({ useStreak: vi.fn() }))
vi.mock('./useNotifications', () => ({ useNotifications: vi.fn() }))
vi.mock('./notificationsApi', () => ({ insertNotifications: vi.fn().mockResolvedValue(undefined) }))

const pet = { id: 'p-sync', name: 'Buddy' } as never

it('an 8 day streak is a new notice even though a 4 day notice exists', () => {
  const four = { kind: 'streak', title: '4 day streak!', body: 'Keep it going tomorrow' }
  const out = generateNotifications({ pet, vaccines: [], streak: 8, today: '2026-12-06', existing: [four as never] })
  expect(out).toEqual([expect.objectContaining({ kind: 'streak', title: '8 day streak!' })])
  expect(generateNotifications({ pet, vaccines: [], streak: 8, today: '2026-12-06', existing: [...out, four] as never })).toEqual([])
})

it('waits for the streak query before syncing, so the streak notice is not skipped', async () => {
  vi.mocked(useSession).mockReturnValue({ session: { user: { id: 'u1' } }, loading: false } as never)
  vi.mocked(useActivePet).mockReturnValue({ pets: [pet] } as never)
  vi.mocked(useVaccines).mockReturnValue({ data: [] } as never)
  vi.mocked(useNotifications).mockReturnValue({ data: [] } as never)
  vi.mocked(useStreak).mockReturnValue({ current: 0, ready: false } as never)
  const wrapper = hookWrapper()
  const h = renderHook(() => useSyncNotifications('p-sync'), { wrapper })
  await new Promise((r) => setTimeout(r, 20))
  expect(insertNotifications).not.toHaveBeenCalled()
  vi.mocked(useStreak).mockReturnValue({ current: 4, ready: true } as never)
  h.rerender()
  await waitFor(() => expect(insertNotifications).toHaveBeenCalledWith('u1', [expect.objectContaining({ title: '4 day streak!' })]))
})

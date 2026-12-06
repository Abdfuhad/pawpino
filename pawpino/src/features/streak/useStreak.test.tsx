import { renderHook, waitFor } from '@testing-library/react'
import { supabase } from '@/shared/lib/supabase'
import { hookWrapper } from '@/test/render'
import { mockSupabase } from '@/test/supabaseMock'
import { useStreak } from './useStreak'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))
afterEach(() => vi.useRealTimers())

it('turns logs into a streak for the pet', async () => {
  vi.setSystemTime(new Date(2026, 11, 6))
  const logs = ['2026-12-06', '2026-12-05'].map((d) => ({ task_id: 't1', pet_id: 'p1', done_on: d, status: 'done' }))
  const sb = mockSupabase({ task_logs: { data: logs, error: null }, tasks: { data: [{ id: 't1' }], error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { result } = renderHook(() => useStreak('p1'), { wrapper: hookWrapper() })
  await waitFor(() => expect(result.current.current).toBe(2))
  expect(result.current.week).toHaveLength(7)
  expect(result.current.month.has('2026-12-05')).toBe(true)
})

it('is empty without a pet', () => {
  const { result } = renderHook(() => useStreak(undefined), { wrapper: hookWrapper() })
  expect(result.current.current).toBe(0)
})

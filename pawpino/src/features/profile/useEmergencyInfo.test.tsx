import { act, renderHook, waitFor } from '@testing-library/react'
import { supabase } from '@/shared/lib/supabase'
import { hookWrapper } from '@/test/render'
import { mockSupabase } from '@/test/supabaseMock'
import { useEmergencyInfo, useSaveEmergencyInfo } from './useEmergencyInfo'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))

it('loads the row for the pet and upserts changes', async () => {
  const sb = mockSupabase({ emergency_info: { data: { pet_id: 'p1', lost_mode: false }, error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const wrapper = hookWrapper()
  const q = renderHook(() => useEmergencyInfo('p1'), { wrapper })
  await waitFor(() => expect(q.result.current.data).toEqual({ pet_id: 'p1', lost_mode: false }))
  const m = renderHook(() => useSaveEmergencyInfo('p1'), { wrapper })
  await act(() => m.result.current.mutateAsync({ lost_mode: true }))
  expect(sb.argsOf('emergency_info', 'upsert')).toEqual([{ pet_id: 'p1', lost_mode: true }])
})

it('is disabled without a pet', () => {
  const q = renderHook(() => useEmergencyInfo(undefined), { wrapper: hookWrapper() })
  expect(q.result.current.fetchStatus).toBe('idle')
})

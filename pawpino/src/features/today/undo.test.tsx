import { act, renderHook, waitFor } from '@testing-library/react'
import { supabase } from '@/shared/lib/supabase'
import { hookWrapper } from '@/test/render'
import { mockSupabase } from '@/test/supabaseMock'
import { useLogTask, useTodayTasks } from './useTodayTasks'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))

const rows = [
  { id: 't1', pet_id: 'p1', kind: 'meal', title: 'Breakfast', scheduled_time: '08:00:00', sort: 0, task_logs: [{ id: 'l1', task_id: 't1', pet_id: 'p1', done_on: '2026-12-06', status: 'done' }] },
  { id: 't2', pet_id: 'p1', kind: 'walk', title: 'Morning walk', scheduled_time: '08:30:00', sort: 1, task_logs: [] },
]

it('undoing a done task deletes its log and reopens it instead of marking it skipped', async () => {
  const reopened = [{ ...rows[0], task_logs: [] }, rows[1]]
  const sb = mockSupabase({ tasks: [{ data: rows, error: null }, { data: reopened, error: null }] })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { result } = renderHook(() => ({ q: useTodayTasks('p1'), m: useLogTask('p1') }), { wrapper: hookWrapper() })
  await waitFor(() => expect(result.current.q.data).toBeDefined())
  await act(() => result.current.m.mutateAsync({ taskId: 't1', status: null }))
  expect(sb.argsOf('task_logs', 'delete')).toBeDefined()
  expect(sb.argsOf('task_logs', 'upsert')).toBeUndefined()
  await waitFor(() => expect(result.current.q.data!.find((t) => t.id === 't1')!.log).toBeNull())
})


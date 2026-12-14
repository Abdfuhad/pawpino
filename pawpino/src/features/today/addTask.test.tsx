import { act, renderHook, waitFor } from '@testing-library/react'
import { supabase } from '@/shared/lib/supabase'
import { hookWrapper } from '@/test/render'
import { mockSupabase } from '@/test/supabaseMock'
import { useAddTask, useTodayTasks } from './useTodayTasks'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))

it('a task added through useAddTask shows up in the today list', async () => {
  const added = { id: 't9', pet_id: 'p1', kind: 'custom', title: 'Brush teeth', scheduled_time: '12:00:00', sort: 0, task_logs: [] }
  // tasks calls in order: first fetch, the insert, the refetch
  const sb = mockSupabase({ tasks: [{ data: [], error: null }, { data: null, error: null }, { data: [added], error: null }] })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { result } = renderHook(() => ({ q: useTodayTasks('p1'), m: useAddTask('p1') }), { wrapper: hookWrapper() })
  await waitFor(() => expect(result.current.q.data).toEqual([]))
  await act(() => result.current.m.mutateAsync({ title: 'Brush teeth', kind: 'custom', time: '12:00' }))
  expect(sb.argsOf('tasks', 'insert')).toEqual([{ pet_id: 'p1', title: 'Brush teeth', kind: 'custom', scheduled_time: '12:00' }])
  await waitFor(() => expect(result.current.q.data?.map((t) => t.title)).toEqual(['Brush teeth']))
})

it('names the task_id foreign key when embedding task_logs (the table has two links to tasks)', async () => {
  const sb = mockSupabase({ tasks: { data: [], error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { result } = renderHook(() => useTodayTasks('p1'), { wrapper: hookWrapper() })
  await waitFor(() => expect(result.current.data).toBeDefined())
  expect(sb.argsOf('tasks', 'select')).toEqual(['*, task_logs!task_logs_task_id_fkey(*)'])
})

it("only weekly tasks due on the day's weekday are listed (2026-12-13 is a Sunday)", async () => {
  const row = (id: string, frequency: string, weekday: number | null) => ({ id, pet_id: 'p1', kind: 'custom', title: id, scheduled_time: '10:00:00', sort: 0, frequency, weekday, task_logs: [] })
  const sb = mockSupabase({ tasks: { data: [row('daily', 'daily', null), row('sunday', 'weekly', 0), row('monday', 'weekly', 1)], error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { result } = renderHook(() => useTodayTasks('p1', '2026-12-13'), { wrapper: hookWrapper() })
  await waitFor(() => expect(result.current.data?.map((t) => t.id).sort()).toEqual(['daily', 'sunday']))
})

it('a weekly task is inserted with its frequency and weekday', async () => {
  const sb = mockSupabase({ tasks: { data: null, error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { result } = renderHook(() => useAddTask('p1'), { wrapper: hookWrapper() })
  await act(() => result.current.mutateAsync({ title: 'Bath', kind: 'custom', time: '10:00', frequency: 'weekly', weekday: 5 }))
  expect(sb.argsOf('tasks', 'insert')).toEqual([{ pet_id: 'p1', title: 'Bath', kind: 'custom', scheduled_time: '10:00', frequency: 'weekly', weekday: 5 }])
})

it('custom tasks are listed only on their chosen weekdays', async () => {
  const row = (id: string, weekdays: number[]) => ({ id, pet_id: 'p1', kind: 'custom', title: id, scheduled_time: '10:00:00', sort: 0, frequency: 'custom', weekday: null, weekdays, task_logs: [] })
  const sb = mockSupabase({ tasks: { data: [row('sun-wed', [0, 3]), row('mon-fri', [1, 5])], error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { result } = renderHook(() => useTodayTasks('p1', '2026-12-13'), { wrapper: hookWrapper() }) // a Sunday
  await waitFor(() => expect(result.current.data?.map((t) => t.id)).toEqual(['sun-wed']))
})

it('a custom task is inserted with its weekdays', async () => {
  const sb = mockSupabase({ tasks: { data: null, error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { result } = renderHook(() => useAddTask('p1'), { wrapper: hookWrapper() })
  await act(() => result.current.mutateAsync({ title: 'Tablet', kind: 'medicine', time: '09:00', frequency: 'custom', weekdays: [1, 5] }))
  expect(sb.argsOf('tasks', 'insert')).toEqual([{ pet_id: 'p1', title: 'Tablet', kind: 'medicine', scheduled_time: '09:00', frequency: 'custom', weekdays: [1, 5] }])
})

it('a once task is listed only on its date', async () => {
  const row = (id: string, on_date: string) => ({ id, pet_id: 'p1', kind: 'custom', title: id, scheduled_time: '10:00:00', sort: 0, frequency: 'once', weekday: null, weekdays: null, on_date, task_logs: [] })
  const sb = mockSupabase({ tasks: { data: [row('today', '2026-12-13'), row('tomorrow', '2026-12-14'), row('yesterday', '2026-12-12')], error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { result } = renderHook(() => useTodayTasks('p1', '2026-12-13'), { wrapper: hookWrapper() })
  await waitFor(() => expect(result.current.data?.map((t) => t.id)).toEqual(['today']))
})

it('a once task is inserted with its date', async () => {
  const sb = mockSupabase({ tasks: { data: null, error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { result } = renderHook(() => useAddTask('p1'), { wrapper: hookWrapper() })
  await act(() => result.current.mutateAsync({ title: 'Vet pickup', kind: 'custom', time: '10:00', frequency: 'once', onDate: '2026-12-20' }))
  expect(sb.argsOf('tasks', 'insert')).toEqual([{ pet_id: 'p1', title: 'Vet pickup', kind: 'custom', scheduled_time: '10:00', frequency: 'once', on_date: '2026-12-20' }])
})

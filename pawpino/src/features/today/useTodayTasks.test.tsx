import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { PropsWithChildren } from 'react'
import { supabase } from '@/shared/lib/supabase'
import { mockSupabase } from '@/test/supabaseMock'
import { useLogTask, useTodayTasks } from './useTodayTasks'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))

const rows = [
  { id: 't2', pet_id: 'p1', kind: 'walk', title: 'Morning walk', scheduled_time: '08:30:00', sort: 1, task_logs: [] },
  { id: 't1', pet_id: 'p1', kind: 'meal', title: 'Breakfast', scheduled_time: '08:00:00', sort: 0, task_logs: [{ id: 'l1', task_id: 't1', pet_id: 'p1', done_on: '2026-12-06', status: 'done' }] },
]

function wrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return { qc, Wrapper: ({ children }: PropsWithChildren) => <QueryClientProvider client={qc}>{children}</QueryClientProvider> }
}

it('returns tasks sorted by time with today\'s log attached', async () => {
  const sb = mockSupabase({ tasks: { data: rows, error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { Wrapper } = wrapper()
  const { result } = renderHook(() => useTodayTasks('p1'), { wrapper: Wrapper })
  await waitFor(() => expect(result.current.data).toBeDefined())
  expect(result.current.data!.map((t) => t.title)).toEqual(['Breakfast', 'Morning walk'])
  expect(result.current.data![0].log?.status).toBe('done')
  expect(result.current.data![1].log).toBeNull()
})

it('optimistically marks a task done and keeps it on a network failure', async () => {
  const sb = mockSupabase({ tasks: { data: rows, error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { Wrapper } = wrapper()
  const { result } = renderHook(() => ({ q: useTodayTasks('p1'), m: useLogTask('p1') }), { wrapper: Wrapper })
  await waitFor(() => expect(result.current.q.data).toBeDefined())

  // make the upsert fail like a dropped connection
  sb.from.mockImplementation(((table: string) => {
    if (table === 'task_logs') return { upsert: () => Promise.reject(new TypeError('Failed to fetch')) }
    return mockSupabase({ tasks: { data: rows, error: null } }).from(table)
  }) as never)

  act(() => result.current.m.mutate({ taskId: 't2', status: 'done' }))
  await waitFor(() => expect(result.current.q.data![1].log?.status).toBe('done'))
  await waitFor(() => expect(result.current.m.isError).toBe(true))
  expect(result.current.q.data![1].log?.status).toBe('done') // kept
})

it('rolls back the optimistic tick on a server error', async () => {
  const sb = mockSupabase({ tasks: { data: rows, error: null }, task_logs: { data: null, error: { message: 'duplicate key' } } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const { Wrapper } = wrapper()
  const { result } = renderHook(() => ({ q: useTodayTasks('p1'), m: useLogTask('p1') }), { wrapper: Wrapper })
  await waitFor(() => expect(result.current.q.data).toBeDefined())
  act(() => result.current.m.mutate({ taskId: 't2', status: 'done' }))
  await waitFor(() => expect(result.current.m.isError).toBe(true))
  await waitFor(() => expect(result.current.q.data![1].log).toBeNull())
})

import { upsertTaskLog } from '@/features/today/tasksApi'
import { supabase } from '@/shared/lib/supabase'
import { mockSupabase } from '@/test/supabaseMock'
import { fetchWalk, saveWalk, updateWalkNote } from './walksApi'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))
vi.mock('@/features/today/tasksApi', () => ({ upsertTaskLog: vi.fn().mockResolvedValue(undefined) }))

const walk = { petId: 'p1', startedAt: 1_000_000, pausedAt: null, pausedTotalMs: 0, stops: 2, moments: [{ kind: 'potty' as const, at: 1_100_000 }] }

it('saves the walk, its moments and marks the walk task done', async () => {
  vi.spyOn(Date, 'now').mockReturnValue(1_000_000 + 600_000)
  const sb = mockSupabase({ walks: { data: { id: 'w1' }, error: null }, tasks: { data: [{ id: 't-walk' }], error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const saved = await saveWalk(walk, 1234.6)
  expect(saved).toEqual({ id: 'w1' })
  expect(sb.argsOf('walks', 'insert')?.[0]).toMatchObject({ pet_id: 'p1', duration_s: 600, distance_m: 1235, stops: 2 })
  expect(sb.argsOf('walk_moments', 'insert')).toEqual([[{ walk_id: 'w1', kind: 'potty', at: new Date(1_100_000).toISOString() }]])
  expect(upsertTaskLog).toHaveBeenCalledWith(expect.objectContaining({ taskId: 't-walk', petId: 'p1', status: 'done' }))
  vi.restoreAllMocks()
})

it('reads and annotates a walk', async () => {
  const sb = mockSupabase({ walks: [{ data: { id: 'w1', note: null }, error: null }, { data: null, error: null }, { data: null, error: { message: 'gone' } }] })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  expect(await fetchWalk('w1')).toEqual({ id: 'w1', note: null })
  await updateWalkNote('w1', 'Sunny')
  expect(sb.argsOf('walks', 'update')).toEqual([{ note: 'Sunny' }])
  await expect(fetchWalk('w1')).rejects.toThrow('gone')
})

import { supabase } from '@/shared/lib/supabase'
import { mockSupabase } from '@/test/supabaseMock'
import * as api from './healthApi'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))
const use = (sb: ReturnType<typeof mockSupabase>) => vi.mocked(supabase.from).mockImplementation(sb.from as never)

it('reads vaccines, visits and weights scoped to the pet', async () => {
  const sb = mockSupabase({ vaccines: { data: [{ id: 'v1' }], error: null }, vet_visits: { data: null, error: null }, weights: { data: [{ kg: 24 }], error: null } })
  use(sb)
  expect(await api.fetchVaccines('p1')).toEqual([{ id: 'v1' }])
  expect(await api.fetchVisits('p1')).toEqual([])
  expect(await api.fetchWeights('p1')).toEqual([{ kg: 24 }])
  expect(sb.argsOf('vaccines', 'eq')).toEqual(['pet_id', 'p1'])
  expect(sb.argsOf('weights', 'order')).toEqual(['measured_on', { ascending: false }])
})

it('writes updates and inserts', async () => {
  const sb = mockSupabase()
  use(sb)
  await api.updateVaccine('v1', { last_dose: '2026-01-01' })
  await api.insertVisit({ pet_id: 'p1', title: 'Shot', at: '2026-12-10T10:00:00Z' })
  await api.updateVisit('vis1', { title: 'Moved' })
  await api.insertWeight('p1', 24.5, '2026-12-06')
  expect(sb.argsOf('vaccines', 'update')).toEqual([{ last_dose: '2026-01-01' }])
  expect(sb.argsOf('vet_visits', 'insert')?.[0]).toMatchObject({ title: 'Shot' })
  expect(sb.argsOf('vet_visits', 'eq')).toEqual(['id', 'vis1'])
  expect(sb.argsOf('weights', 'insert')).toEqual([{ pet_id: 'p1', kg: 24.5, measured_on: '2026-12-06' }])
})

it('surfaces supabase errors', async () => {
  use(mockSupabase({ vaccines: { data: null, error: { message: 'boom' } } }))
  await expect(api.fetchVaccines('p1')).rejects.toThrow('boom')
})

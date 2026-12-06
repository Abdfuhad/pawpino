import { supabase } from '@/shared/lib/supabase'
import { mockSupabase } from '@/test/supabaseMock'
import { fetchRecentMoods, upsertMood } from './moodApi'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))

it('upserts one mood per pet per day', async () => {
  const sb = mockSupabase()
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  await upsertMood('p1', { mood: 'itchy', symptoms: ['scratching'], duration: '2_3_days' }, '2026-12-06')
  expect(sb.argsOf('mood_logs', 'upsert')).toEqual([
    { pet_id: 'p1', logged_on: '2026-12-06', mood: 'itchy', symptoms: ['scratching'], duration: '2_3_days' },
    { onConflict: 'pet_id,logged_on' },
  ])
})

it('fetches the last N days newest first, and throws on error', async () => {
  const sb = mockSupabase({ mood_logs: [{ data: [{ mood: 'happy' }], error: null }, { data: null, error: { message: 'nope' } }] })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  expect(await fetchRecentMoods('p1', 7)).toEqual([{ mood: 'happy' }])
  expect(sb.argsOf('mood_logs', 'gte')?.[0]).toBe('logged_on')
  await expect(fetchRecentMoods('p1', 7)).rejects.toThrow('nope')
})

import { supabase } from '@/shared/lib/supabase'
import { mockSupabase } from '@/test/supabaseMock'
import { createPetFromDraft } from './petsApi'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))

const pet = { id: 'pet-1', owner_id: 'user-1', name: 'Buddy', species: 'dog', sex: 'male', age_band: '1_3' }

it('inserts the pet from the draft, then its default tasks and vaccines', async () => {
  const sb = mockSupabase({ pets: { data: pet, error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)

  const result = await createPetFromDraft({ name: 'Buddy', species: 'dog', sex: 'male', ageBand: '1_3', goals: ['tips'], breed: 'Lab' }, 'user-1')

  expect(result).toEqual(pet)
  expect(sb.argsOf('pets', 'insert')?.[0]).toMatchObject({ owner_id: 'user-1', name: 'Buddy', species: 'dog', sex: 'male', age_band: '1_3', goals: ['tips'], breed: 'Lab' })
  const tasks = sb.argsOf('tasks', 'insert')?.[0] as { title: string; scheduled_time: string; pet_id: string }[]
  expect(tasks.map((t) => [t.title, t.scheduled_time])).toEqual([['Breakfast', '08:00'], ['Morning walk', '08:30'], ['Dinner', '18:30']])
  expect(tasks.every((t) => t.pet_id === 'pet-1')).toBe(true)
  const vaccines = sb.argsOf('vaccines', 'insert')?.[0] as { name: string; last_dose: null }[]
  expect(vaccines.map((v) => v.name)).toEqual(['Rabies', 'DHPP', 'Leptospirosis', 'Kennel cough'])
  expect(vaccines.every((v) => v.last_dose === null)).toBe(true)
})

it('throws the supabase error', async () => {
  const sb = mockSupabase({ pets: { data: null, error: { message: 'nope' } } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  await expect(createPetFromDraft({ name: 'B', species: 'dog', sex: 'male', ageBand: '1_3', goals: [] }, 'u')).rejects.toThrow('nope')
})

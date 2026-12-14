import { supabase } from '@/shared/lib/supabase'
import { mockSupabase } from '@/test/supabaseMock'
import { createPetFromDraft } from './petsApi'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))

const pet = { id: 'pet-1', owner_id: 'user-1', name: 'Buddy', species: 'dog', sex: 'male', age_band: '1_3' }

it('inserts the pet from the draft, then its default vaccines and starter tasks', async () => {
  const sb = mockSupabase({ pets: { data: pet, error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)

  const result = await createPetFromDraft({ name: 'Buddy', species: 'dog', sex: 'male', ageBand: '1_3', goals: ['tips'], breed: 'Lab' }, 'user-1')

  expect(result).toEqual(pet)
  expect(sb.argsOf('pets', 'insert')?.[0]).toMatchObject({ owner_id: 'user-1', name: 'Buddy', species: 'dog', sex: 'male', age_band: '1_3', goals: ['tips'], breed: 'Lab' })
  expect(sb.argsOf('tasks', 'insert')?.[0]).toHaveLength(3)
  const vaccines = sb.argsOf('vaccines', 'insert')?.[0] as { name: string; last_dose: null }[]
  expect(vaccines.map((v) => v.name)).toEqual(['Rabies', 'DHPP', 'Leptospirosis', 'Kennel cough'])
  expect(vaccines.every((v) => v.last_dose === null)).toBe(true)
})

it('throws the supabase error', async () => {
  const sb = mockSupabase({ pets: { data: null, error: { message: 'nope' } } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  await expect(createPetFromDraft({ name: 'B', species: 'dog', sex: 'male', ageBand: '1_3', goals: [] }, 'u')).rejects.toThrow('nope')
})

it('folds the type of an other pet into breed', async () => {
  const sb = mockSupabase({ pets: { data: pet, error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  await createPetFromDraft({ name: 'Thumper', species: 'other', sex: 'male', goals: [], petType: 'Rabbit', breed: 'Holland Lop' }, 'user-1')
  expect(sb.argsOf('pets', 'insert')?.[0]).toMatchObject({ species: 'other', breed: 'Rabbit · Holland Lop' })
})

it('seeds starter meals for a cat and adds a walk for a dog', async () => {
  const sb = mockSupabase({ pets: { data: { ...pet, species: 'cat' }, error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  await createPetFromDraft({ name: 'Luna', species: 'cat', sex: 'female', goals: [] }, 'user-1')
  expect((sb.argsOf('tasks', 'insert')?.[0] as { title: string }[]).map((t) => t.title)).toEqual(['Breakfast', 'Dinner'])

  const sb2 = mockSupabase({ pets: { data: pet, error: null } })
  vi.mocked(supabase.from).mockImplementation(sb2.from as never)
  await createPetFromDraft({ name: 'Buddy', species: 'dog', sex: 'male', goals: [] }, 'user-1')
  expect((sb2.argsOf('tasks', 'insert')?.[0] as { title: string }[]).map((t) => t.title)).toEqual(['Breakfast', 'Dinner', 'Morning walk'])
})

import { toast } from 'sonner'
import { supabase } from '@/shared/lib/supabase'
import { mockSupabase } from '@/test/supabaseMock'
import { createPetFromDraft } from './petsApi'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

it('still returns the created pet when seeding the default vaccines fails, so a retry cannot duplicate the pet', async () => {
  const pet = { id: 'pet-1', name: 'Buddy' }
  const sb = mockSupabase({ pets: { data: pet, error: null }, vaccines: { data: null, error: { message: 'vaccines down' } } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const result = await createPetFromDraft({ name: 'Buddy', species: 'dog', sex: 'male', ageBand: '1_3', goals: [] }, 'u1')
  expect(result).toEqual(pet)
  expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/default vaccines/i))
})

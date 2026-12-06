import { supabase } from '@/shared/lib/supabase'
import { fetchPublicCard } from './profileApi'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { rpc: vi.fn() } }))

it('calls the single-row RPC with the pet id', async () => {
  const single = vi.fn().mockResolvedValue({ data: { id: 'p1', name: 'Buddy' }, error: null })
  vi.mocked(supabase.rpc).mockReturnValue({ single } as never)
  expect(await fetchPublicCard('p1')).toEqual({ id: 'p1', name: 'Buddy' })
  expect(supabase.rpc).toHaveBeenCalledWith('get_public_card', { p_id: 'p1' })
})

it('throws when the card is missing', async () => {
  vi.mocked(supabase.rpc).mockReturnValue({ single: vi.fn().mockResolvedValue({ data: null, error: { message: 'no rows' } }) } as never)
  await expect(fetchPublicCard('zz')).rejects.toThrow('no rows')
})

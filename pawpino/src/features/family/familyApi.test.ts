import { supabase } from '@/shared/lib/supabase'
import { createInvite, joinPet, tokenFromLink } from './familyApi'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn(), rpc: vi.fn() } }))

const TOKEN = '3f2b8c1e-5d4a-4e6f-9a7b-1c2d3e4f5a6b'

describe('tokenFromLink', () => {
  it('finds the invite token in a link, a bare token or scanned text', () => {
    expect(tokenFromLink(`https://pawpino.app/join/${TOKEN}`)).toBe(TOKEN)
    expect(tokenFromLink(`  ${TOKEN.toUpperCase()}  `)).toBe(TOKEN)
  })
  it('rejects anything else', () => {
    expect(tokenFromLink('https://example.com/join/not-a-token')).toBeNull()
    expect(tokenFromLink('')).toBeNull()
  })
})

it('createInvite replaces the pet’s invite with a fresh token that expires in a week', async () => {
  const single = vi.fn().mockResolvedValue({ data: { token: 't', expires_at: 'e' }, error: null })
  const upsert = vi.fn(() => ({ select: () => ({ single }) }))
  vi.mocked(supabase.from).mockReturnValue({ upsert } as never)
  await createInvite('p1')
  const [row, opts] = upsert.mock.calls[0] as unknown as [{ pet_id: string; token: string; expires_at: string }, { onConflict: string }]
  expect(row.pet_id).toBe('p1')
  expect(row.token).toMatch(/^[0-9a-f-]{36}$/)
  expect(new Date(row.expires_at).getTime() - Date.now()).toBeGreaterThan(6.9 * 864e5)
  expect(opts).toEqual({ onConflict: 'pet_id' })
})

it('joinPet returns the pet id and surfaces the database message', async () => {
  vi.mocked(supabase.rpc).mockResolvedValueOnce({ data: 'p1', error: null } as never)
  expect(await joinPet(TOKEN)).toBe('p1')
  expect(supabase.rpc).toHaveBeenCalledWith('join_pet', { p_token: TOKEN })
  vi.mocked(supabase.rpc).mockResolvedValueOnce({ data: null, error: { message: 'This invite link has expired or is no longer valid' } } as never)
  await expect(joinPet(TOKEN)).rejects.toThrow('no longer valid')
})

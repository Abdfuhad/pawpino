import { supabase } from '@/shared/lib/supabase'
import { signInWithEmail, signOut, signUpWithEmail } from './authApi'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { auth: { signUp: vi.fn(), signInWithPassword: vi.fn(), signOut: vi.fn() } } }))

it('signs up with the name in user metadata', async () => {
  vi.mocked(supabase.auth.signUp).mockResolvedValue({ error: null } as never)
  await signUpWithEmail({ name: 'Asha', email: 'a@b.co', password: 'pawpino123' })
  expect(supabase.auth.signUp).toHaveBeenCalledWith({ email: 'a@b.co', password: 'pawpino123', options: { data: { name: 'Asha' } } })
})

it('signs in and out, surfacing auth errors', async () => {
  vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({ error: { message: 'Invalid login credentials' } } as never)
  await expect(signInWithEmail({ email: 'a@b.co', password: 'x' })).rejects.toThrow('Invalid login credentials')
  vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: null } as never)
  await expect(signOut()).resolves.toBeUndefined()
})

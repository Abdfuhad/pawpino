import { supabase } from '@/shared/lib/supabase'
import { signUpWithEmail } from './authApi'

vi.mock('@/shared/lib/supabase', () => ({
  supabase: { auth: { signUp: vi.fn().mockResolvedValue({ error: null }) } },
}))

it('passes the display name as user metadata on sign up', async () => {
  await signUpWithEmail({ name: 'Asha', email: 'a@b.co', password: 'secret123' })
  expect(supabase.auth.signUp).toHaveBeenCalledWith({
    email: 'a@b.co',
    password: 'secret123',
    options: { data: { name: 'Asha' } },
  })
})

it('throws the supabase error message', async () => {
  vi.mocked(supabase.auth.signUp).mockResolvedValueOnce({ error: { message: 'Email taken' } } as never)
  await expect(signUpWithEmail({ name: 'A', email: 'a@b.co', password: 'x'.repeat(8) })).rejects.toThrow('Email taken')
})

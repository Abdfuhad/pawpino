import { supabase } from '@/shared/lib/supabase'

export async function signUpWithEmail({ name, email, password }: { name: string; email: string; password: string }) {
  const { error } = await supabase.auth.signUp({ email, password, options: { data: { name } } })
  if (error) throw new Error(error.message)
}

export async function signInWithEmail({ email, password }: { email: string; password: string }) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.message)
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(error.message)
}

import { z } from 'zod'

const schema = z.object({
  VITE_SUPABASE_URL: z.url(),
  // Supabase now issues "publishable" keys; older projects have an "anon" key. Either works.
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
  VITE_SUPABASE_ANON_KEY: z.string().optional(),
})

const parsed = schema.safeParse(import.meta.env)
if (!parsed.success) {
  const missing = parsed.error.issues.map((i) => String(i.path[0])).join(', ')
  throw new Error(`Missing env: ${missing}`)
}
const key = parsed.data.VITE_SUPABASE_PUBLISHABLE_KEY || parsed.data.VITE_SUPABASE_ANON_KEY
if (!key) throw new Error('Missing env: VITE_SUPABASE_PUBLISHABLE_KEY')

export const env = {
  SUPABASE_URL: parsed.data.VITE_SUPABASE_URL,
  SUPABASE_KEY: key,
}

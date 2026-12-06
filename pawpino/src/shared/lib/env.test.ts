import { describe, it, expect, vi, beforeEach } from 'vitest'

beforeEach(() => vi.resetModules())

describe('env', () => {
  it('throws a clear error when VITE_SUPABASE_URL is missing', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'k')
    await expect(import('./env')).rejects.toThrow(/VITE_SUPABASE_URL/)
  })

  it('accepts the publishable key name', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_1')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
    const { env } = await import('./env')
    expect(env.SUPABASE_KEY).toBe('sb_publishable_1')
  })

  it('falls back to the legacy anon key name', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon1')
    const { env } = await import('./env')
    expect(env.SUPABASE_KEY).toBe('anon1')
  })
})

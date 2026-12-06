import { act, renderHook, waitFor } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import { supabase } from '@/shared/lib/supabase'
import { SessionProvider } from './SessionProvider'
import { useSession } from './useSession'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { auth: { getSession: vi.fn(), onAuthStateChange: vi.fn() } } }))

it('loads the session then follows auth changes', async () => {
  let fire: (e: string, s: unknown) => void = () => undefined
  const unsubscribe = vi.fn()
  vi.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: null } } as never)
  vi.mocked(supabase.auth.onAuthStateChange).mockImplementation(((cb: typeof fire) => { fire = cb; return { data: { subscription: { unsubscribe } } } }) as never)
  const wrapper = ({ children }: PropsWithChildren) => <SessionProvider>{children}</SessionProvider>
  const { result, unmount } = renderHook(() => useSession(), { wrapper })
  expect(result.current.loading).toBe(true)
  await waitFor(() => expect(result.current.loading).toBe(false))
  act(() => fire('SIGNED_IN', { user: { id: 'u1' } }))
  expect(result.current.session).toEqual({ user: { id: 'u1' } })
  unmount()
  expect(unsubscribe).toHaveBeenCalled()
})

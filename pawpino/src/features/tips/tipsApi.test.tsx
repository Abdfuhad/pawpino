import { act, renderHook, waitFor } from '@testing-library/react'
import { useSession } from '@/features/auth/useSession'
import { supabase } from '@/shared/lib/supabase'
import { hookWrapper } from '@/test/render'
import { mockSupabase } from '@/test/supabaseMock'
import { useSavedTips, useToggleSavedTip } from './tipsApi'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))
vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))

beforeEach(() => vi.mocked(useSession).mockReturnValue({ session: { user: { id: 'u1' } }, loading: false } as never))

it('lists saved slugs and toggles save/unsave', async () => {
  const sb = mockSupabase({ saved_tips: { data: [{ tip_slug: 'why-dogs-scratch' }], error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  const wrapper = hookWrapper()
  const saved = renderHook(() => useSavedTips(), { wrapper })
  await waitFor(() => expect(saved.result.current.data).toEqual(['why-dogs-scratch']))
  const toggle = renderHook(() => useToggleSavedTip(), { wrapper })
  await act(() => toggle.result.current.mutateAsync({ slug: 'fresh-water-always', saved: false }))
  await act(() => toggle.result.current.mutateAsync({ slug: 'why-dogs-scratch', saved: true }))
  expect(sb.argsOf('saved_tips', 'insert')).toEqual([{ user_id: 'u1', tip_slug: 'fresh-water-always' }])
  expect(sb.argsOf('saved_tips', 'eq')).toEqual(['tip_slug', 'why-dogs-scratch'])
})

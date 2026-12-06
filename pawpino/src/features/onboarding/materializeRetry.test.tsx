import { act, renderHook, waitFor } from '@testing-library/react'
import type { Session } from '@supabase/supabase-js'
import { useSession } from '@/features/auth/useSession'
import { createPetFromDraft } from '@/features/pets/petsApi'
import { hookWrapper } from '@/test/render'
import { readDraft, writeDraft, type PetDraft } from './draft'
import { useMaterializeDraft } from './useMaterializeDraft'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))
vi.mock('@/features/pets/petsApi', () => ({ createPetFromDraft: vi.fn() }))

const draft: PetDraft = { name: 'Buddy', species: 'dog', sex: 'male', ageBand: '1_3', goals: [] }

beforeEach(() => {
  sessionStorage.clear(); localStorage.clear()
  vi.mocked(createPetFromDraft).mockReset()
  vi.mocked(useSession).mockReturnValue({ session: { user: { id: 'u1' } } as unknown as Session, loading: false })
})

it('keeps the draft on failure and exposes retry, which tries again', async () => {
  writeDraft(draft)
  vi.mocked(createPetFromDraft).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ id: 'pet-1' } as never)
  const { result } = renderHook(() => useMaterializeDraft(), { wrapper: hookWrapper() })
  await waitFor(() => expect(result.current.status).toBe('error'))
  expect(readDraft()).toEqual(draft)
  act(() => result.current.retry())
  await waitFor(() => expect(result.current.status).toBe('done'))
  expect(createPetFromDraft).toHaveBeenCalledTimes(2)
  expect(readDraft()).toBeNull()
})

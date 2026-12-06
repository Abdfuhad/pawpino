import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import type { PropsWithChildren } from 'react'
import { useSession } from '@/features/auth/useSession'
import { createPetFromDraft } from '@/features/pets/petsApi'
import { readDraft, writeDraft } from './draft'
import { useMaterializeDraft } from './useMaterializeDraft'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))
vi.mock('@/features/pets/petsApi', () => ({ createPetFromDraft: vi.fn() }))

import type { PetDraft } from './draft'
const draft: PetDraft = { name: 'Buddy', species: 'dog', sex: 'male', ageBand: '1_3', goals: [] }
const pet = { id: 'pet-1', name: 'Buddy' }
const wrapper = ({ children }: PropsWithChildren) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
)

beforeEach(() => {
  sessionStorage.clear()
  localStorage.clear()
  vi.mocked(createPetFromDraft).mockReset()
  vi.mocked(useSession).mockReturnValue({ session: { user: { id: 'user-1' } } as unknown as Session, loading: false })
})

it('creates the pet from the draft once a session exists, then clears the draft', async () => {
  writeDraft(draft)
  vi.mocked(createPetFromDraft).mockResolvedValue(pet as never)
  renderHook(() => useMaterializeDraft(), { wrapper })
  await waitFor(() => expect(createPetFromDraft).toHaveBeenCalledWith(draft, 'user-1'))
  await waitFor(() => expect(readDraft()).toBeNull())
  expect(localStorage.getItem('pawpino.activePetId')).toBe('pet-1')
})

it('does nothing when there is no draft', async () => {
  renderHook(() => useMaterializeDraft(), { wrapper })
  await new Promise((r) => setTimeout(r, 10))
  expect(createPetFromDraft).not.toHaveBeenCalled()
})

it('runs once even if the hook re-renders', async () => {
  writeDraft(draft)
  vi.mocked(createPetFromDraft).mockResolvedValue(pet as never)
  const { rerender } = renderHook(() => useMaterializeDraft(), { wrapper })
  rerender()
  rerender()
  await waitFor(() => expect(createPetFromDraft).toHaveBeenCalledTimes(1))
})

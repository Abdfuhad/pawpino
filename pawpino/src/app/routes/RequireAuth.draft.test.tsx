import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { useSession } from '@/features/auth/useSession'
import { useMaterializeDraft } from '@/features/onboarding/useMaterializeDraft'
import { RequireAuth } from './RequireAuth'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))
vi.mock('@/features/onboarding/useMaterializeDraft', () => ({ useMaterializeDraft: vi.fn(() => ({ status: 'idle' })) }))

it('turns a pending pet draft into a pet on any authenticated page, not only the care card', () => {
  vi.mocked(useSession).mockReturnValue({ session: { user: { id: 'u1' } }, loading: false } as never)
  render(
    <MemoryRouter initialEntries={['/today']}>
      <Routes><Route element={<RequireAuth />}><Route path="/today" element={<p>today</p>} /></Route></Routes>
    </MemoryRouter>,
  )
  expect(useMaterializeDraft).toHaveBeenCalled()
})

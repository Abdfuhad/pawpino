import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { useSession } from '@/features/auth/useSession'
import { RequireAuth } from './RequireAuth'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))
vi.mock('@/features/onboarding/useMaterializeDraft', () => ({ useMaterializeDraft: vi.fn(() => ({ status: 'idle' })) }))

it('redirects to /login when there is no session', () => {
  vi.mocked(useSession).mockReturnValue({ session: null, loading: false })
  render(
    <MemoryRouter initialEntries={['/today']}>
      <Routes>
        <Route element={<RequireAuth />}>
          <Route path="/today" element={<p>today</p>} />
        </Route>
        <Route path="/login" element={<p>login</p>} />
      </Routes>
    </MemoryRouter>,
  )
  expect(screen.getByText('login')).toBeInTheDocument()
})

it('renders nothing while the session is loading', () => {
  vi.mocked(useSession).mockReturnValue({ session: null, loading: true })
  render(
    <MemoryRouter initialEntries={['/today']}>
      <Routes>
        <Route element={<RequireAuth />}>
          <Route path="/today" element={<p>today</p>} />
        </Route>
        <Route path="/login" element={<p>login</p>} />
      </Routes>
    </MemoryRouter>,
  )
  expect(screen.queryByText('login')).toBeNull()
  expect(screen.queryByText('today')).toBeNull()
})

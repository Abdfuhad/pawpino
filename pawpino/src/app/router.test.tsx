import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryRouter } from 'react-router'
import type { Session } from '@supabase/supabase-js'
import { useSession } from '@/features/auth/useSession'
import { routes } from './router'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))
vi.mock('@/shared/lib/supabase', () => ({ supabase: { auth: {}, from: vi.fn() } }))

const fakeSession = { user: { id: 'user-1' } } as unknown as Session

function renderAt(path: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={qc}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </QueryClientProvider>,
  )
}

it.each(['/today', '/health', '/tips', '/profile'])('%s renders inside the tab layout', (path) => {
  vi.mocked(useSession).mockReturnValue({ session: fakeSession, loading: false })
  renderAt(path)
  expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
})

it('/ renders the Welcome screen without a tab bar', () => {
  vi.mocked(useSession).mockReturnValue({ session: null, loading: false })
  renderAt('/')
  expect(screen.queryByRole('navigation', { name: 'Main' })).toBeNull()
  expect(screen.getByText("Let's get started")).toBeInTheDocument()
})

it('a protected route sends a signed-out visitor to /login', () => {
  vi.mocked(useSession).mockReturnValue({ session: null, loading: false })
  renderAt('/today')
  expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument()
})

it.each(['/', '/login'])('%s sends a signed-in visitor straight to Today', (path) => {
  vi.mocked(useSession).mockReturnValue({ session: fakeSession, loading: false })
  renderAt(path)
  expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
})

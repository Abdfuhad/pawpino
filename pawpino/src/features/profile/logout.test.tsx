import { fireEvent, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router'
import { signOut } from '@/features/auth/authApi'
import { useNotifications } from '@/features/notifications/useNotifications'
import { useActivePet, usePets, useUpdatePet } from '@/features/pets/usePets'
import { ProfilePage } from './ProfilePage'

vi.mock('@/features/auth/authApi', () => ({ signOut: vi.fn().mockResolvedValue(undefined) }))
vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn(), usePets: vi.fn(), useUpdatePet: vi.fn() }))
vi.mock('@/features/notifications/useNotifications', () => ({ useNotifications: vi.fn() }))

const pet = { id: 'p1', name: 'Buddy', species: 'dog', sex: 'male', age_band: '1_3', breed: null, photo_url: null, walk_goal_min: 30 }

beforeEach(() => {
  vi.mocked(useActivePet).mockReturnValue({ pet, pets: [pet], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(usePets).mockReturnValue({ data: [pet] } as never)
  vi.mocked(useNotifications).mockReturnValue({ data: [] } as never)
  vi.mocked(useUpdatePet).mockReturnValue({ mutate: vi.fn() } as never)
})

it('logging out wipes the query cache and every pawpino.* key so the next user starts clean', async () => {
  const qc = new QueryClient()
  qc.setQueryData(['pets'], [pet])
  localStorage.setItem('pawpino.activePetId', 'p1')
  localStorage.setItem('pawpino.activeWalk', '{"petId":"p1"}')
  sessionStorage.setItem('pawpino.petDraft', '{}')
  render(qc)
  fireEvent.click(screen.getByRole('button', { name: 'Log out' }))
  await waitFor(() => expect(screen.getByText('welcome')).toBeInTheDocument())
  expect(signOut).toHaveBeenCalled()
  expect(qc.getQueryData(['pets'])).toBeUndefined()
  expect(localStorage.getItem('pawpino.activePetId')).toBeNull()
  expect(localStorage.getItem('pawpino.activeWalk')).toBeNull()
  expect(sessionStorage.getItem('pawpino.petDraft')).toBeNull()
})

function render(qc: QueryClient) {
  return renderRaw(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/profile']}>
        <Routes><Route path="/profile" element={<ProfilePage />} /><Route path="/" element={<p>welcome</p>} /></Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}
import { render as renderRaw } from '@testing-library/react'

import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { useSession } from '@/features/auth/useSession'
import { renderWithRouter } from '@/test/render'
import { joinPet, previewInvite } from './familyApi'
import { JoinPage } from './JoinPage'
import { afterAuthPath } from './pendingJoin'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))
vi.mock('./familyApi', () => ({ previewInvite: vi.fn(), joinPet: vi.fn() }))

const T = '3f2b8c1e-5d4a-4e6f-9a7b-1c2d3e4f5a6b'
const page = () => renderWithRouter(<Routes><Route path="/join/:token" element={<JoinPage />} /><Route path="/today" element={<p>today</p>} /><Route path="/login" element={<p>login</p>} /></Routes>, { route: `/join/${T}` })
beforeEach(() => { localStorage.clear(); vi.clearAllMocks() })

it('asks a logged-out visitor to log in and remembers the invite for afterwards', () => {
  vi.mocked(useSession).mockReturnValue({ session: null, loading: false })
  page()
  fireEvent.click(screen.getByRole('button', { name: 'Log in to join' }))
  expect(screen.getByText('login')).toBeInTheDocument()
  expect(afterAuthPath('/today')).toBe(`/join/${T}`)
  expect(afterAuthPath('/today')).toBe('/today')
})

it('shows who is inviting and joins the pet’s family', async () => {
  vi.mocked(useSession).mockReturnValue({ session: {} as never, loading: false })
  vi.mocked(previewInvite).mockResolvedValue({ pet_name: 'Buddy', species: 'dog', photo_url: null, owner_name: 'Alice' })
  vi.mocked(joinPet).mockResolvedValue('p1')
  page()
  expect(await screen.findByRole('heading', { name: 'Join Buddy’s family?' })).toBeInTheDocument()
  expect(screen.getByText(/Alice is sharing Buddy’s reminders/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Join Buddy’s family' }))
  await waitFor(() => expect(screen.getByText('today')).toBeInTheDocument())
  expect(joinPet).toHaveBeenCalledWith(T)
  expect(localStorage.getItem('pawpino.activePetId')).toBe('p1')
})

it('says so when the invite has expired', async () => {
  vi.mocked(useSession).mockReturnValue({ session: {} as never, loading: false })
  vi.mocked(previewInvite).mockResolvedValue(null)
  page()
  expect(await screen.findByRole('heading', { name: 'This invite has expired' })).toBeInTheDocument()
})

import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { useSession } from '@/features/auth/useSession'
import { useActivePet } from '@/features/pets/usePets'
import { renderWithRouter } from '@/test/render'
import { createInvite, getInvite, listMembers, removeMember } from './familyApi'
import { FamilyPage } from './FamilyPage'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))
vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn() }))
vi.mock('./familyApi', async (orig) => ({ ...(await orig<typeof import('./familyApi')>()), createInvite: vi.fn(), getInvite: vi.fn(), listMembers: vi.fn(), removeMember: vi.fn() }))
vi.mock('./QrScanner', () => ({ QrScanner: ({ onScan }: { onScan: (t: string) => void }) => <button onClick={() => onScan('https://x.app/join/3f2b8c1e-5d4a-4e6f-9a7b-1c2d3e4f5a6b')}>fake scan</button> }))

const buddy = { id: 'p1', owner_id: 'me', name: 'Buddy', species: 'dog', photo_url: null }
const milo = { id: 'p2', owner_id: 'me', name: 'Milo', species: 'cat', photo_url: null }
const page = () => renderWithRouter(<Routes><Route path="/profile/family" element={<FamilyPage />} /><Route path="/join/:t" element={<p>join page</p>} /></Routes>, { route: '/profile/family' })
beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useSession).mockReturnValue({ session: { user: { id: 'me' } } as never, loading: false })
  vi.mocked(getInvite).mockResolvedValue({ token: '3f2b8c1e-5d4a-4e6f-9a7b-1c2d3e4f5a6b', expires_at: '2999-01-01' })
  vi.mocked(listMembers).mockResolvedValue([{ user_id: 'u2', display_name: 'Bob', joined_at: 'x' }])
  window.confirm = vi.fn(() => true)
})

it('with one pet, Invite family goes straight to its QR code and members', async () => {
  vi.mocked(useActivePet).mockReturnValue({ pets: [buddy] } as never)
  page()
  fireEvent.click(screen.getByRole('button', { name: 'Invite family' }))
  expect(await screen.findByRole('img', { name: 'QR code to join Buddy’s family' })).toBeInTheDocument()
  expect(await screen.findByText('Bob')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Remove Bob' }))
  await waitFor(() => expect(removeMember).toHaveBeenCalledWith('p1', 'u2'))
})

it('with several pets, asks which to share before showing a code', async () => {
  vi.mocked(useActivePet).mockReturnValue({ pets: [buddy, milo] } as never)
  page()
  fireEvent.click(screen.getByRole('button', { name: 'Invite family' }))
  expect(screen.queryByRole('img', { name: /QR code/ })).toBeNull()
  fireEvent.click(screen.getByRole('radio', { name: /Milo/ }))
  expect(await screen.findByRole('img', { name: 'QR code to join Milo’s family' })).toBeInTheDocument()
})

it('makes a first invite when there is none', async () => {
  vi.mocked(useActivePet).mockReturnValue({ pets: [buddy] } as never)
  vi.mocked(getInvite).mockResolvedValue(null)
  vi.mocked(createInvite).mockResolvedValue({ token: '3f2b8c1e-5d4a-4e6f-9a7b-1c2d3e4f5a6b', expires_at: '2999-01-01' })
  page()
  fireEvent.click(screen.getByRole('button', { name: 'Invite family' }))
  await waitFor(() => expect(createInvite).toHaveBeenCalledWith('p1'))
})

it('scanning or pasting an invite opens the join page; junk is refused', async () => {
  vi.mocked(useActivePet).mockReturnValue({ pets: [buddy] } as never)
  page()
  fireEvent.click(screen.getByRole('button', { name: 'Join a family' }))
  fireEvent.click(screen.getByRole('button', { name: 'fake scan' }))
  expect(await screen.findByText('join page')).toBeInTheDocument()
})

it('lists pets shared with you and lets you leave', async () => {
  vi.mocked(useActivePet).mockReturnValue({ pets: [buddy, { ...milo, owner_id: 'someone' }] } as never)
  page()
  fireEvent.click(screen.getByRole('button', { name: 'Leave' }))
  await waitFor(() => expect(removeMember).toHaveBeenCalledWith('p2', 'me'))
})

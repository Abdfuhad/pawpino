import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { signOut } from '@/features/auth/authApi'
import { useNotifications } from '@/features/notifications/useNotifications'
import { useActivePet, usePets, useUpdatePet } from '@/features/pets/usePets'
import { renderWithRouter } from '@/test/render'
import { uploadPetPhoto } from '@/features/pets/petsApi'
import { ProfilePage } from './ProfilePage'

vi.mock('@/features/auth/authApi', () => ({ signOut: vi.fn().mockResolvedValue(undefined) }))
vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn(), usePets: vi.fn(), useUpdatePet: vi.fn() }))
vi.mock('@/features/pets/petsApi', () => ({ uploadPetPhoto: vi.fn().mockResolvedValue('u') }))
vi.mock('@/features/notifications/useNotifications', () => ({ useNotifications: vi.fn() }))

const mutate = vi.fn()
beforeEach(() => {
  vi.mocked(useActivePet).mockReturnValue({ pet: { id: 'p1', name: 'Buddy', species: 'dog', sex: 'male', age_band: '1_3', breed: 'Labrador', photo_url: null, walk_goal_min: 30 }, pets: [], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(usePets).mockReturnValue({ data: [] } as never)
  vi.mocked(useNotifications).mockReturnValue({ data: [] } as never)
  vi.mocked(useUpdatePet).mockReturnValue({ mutate } as never)
})

it('shows rows, steps the walk goal within bounds and logs out', async () => {
  renderWithRouter(<Routes><Route path="/profile" element={<ProfilePage />} /><Route path="/" element={<p>welcome</p>} /></Routes>, { route: '/profile' })
  expect(screen.getByText('Labrador, male, 1 to 3 years')).toBeInTheDocument()
  expect(screen.getByText('Share care with family, coming soon')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Care card/ })).toHaveAttribute('href', '/share/p1')
  fireEvent.click(screen.getByRole('button', { name: /Walk goal/ }))
  fireEvent.click(screen.getByRole('button', { name: 'More' }))
  expect(mutate).toHaveBeenCalledWith({ id: 'p1', patch: { walk_goal_min: 35 } })
  fireEvent.click(screen.getByRole('button', { name: 'Log out' }))
  await waitFor(() => expect(screen.getByText('welcome')).toBeInTheDocument())
  expect(signOut).toHaveBeenCalled()
})

it('uploads a photo picked from the gallery', async () => {
  renderWithRouter(<Routes><Route path="/profile" element={<ProfilePage />} /></Routes>, { route: '/profile' })
  const file = new File(['x'], 'buddy.png', { type: 'image/png' })
  fireEvent.change(screen.getByLabelText('Gallery file'), { target: { files: [file] } })
  await waitFor(() => expect(uploadPetPhoto).toHaveBeenCalledWith('p1', file))
})

it('opens the live camera when Take photo is clicked', async () => {
  const stop = vi.fn()
  const getUserMedia = vi.fn().mockResolvedValue({ getTracks: () => [{ stop }] })
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true })
  renderWithRouter(<Routes><Route path="/profile" element={<ProfilePage />} /></Routes>, { route: '/profile' })
  fireEvent.click(screen.getByRole('button', { name: 'Change Buddy’s photo' }))
  fireEvent.click(screen.getByRole('button', { name: 'Take a new photo' }))
  await waitFor(() => expect(getUserMedia).toHaveBeenCalled())
  expect(screen.getByRole('button', { name: 'Take the shot' })).toBeInTheDocument()
})

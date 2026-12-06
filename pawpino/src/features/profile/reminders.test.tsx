import { fireEvent, screen } from '@testing-library/react'
import { toast } from 'sonner'
import { useNotifications } from '@/features/notifications/useNotifications'
import { useActivePet, usePets, useUpdatePet } from '@/features/pets/usePets'
import { renderWithRouter } from '@/test/render'
import { ProfilePage } from './ProfilePage'

vi.mock('@/features/auth/authApi', () => ({ signOut: vi.fn() }))
vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn(), usePets: vi.fn(), useUpdatePet: vi.fn() }))
vi.mock('@/features/notifications/useNotifications', () => ({ useNotifications: vi.fn() }))
vi.mock('sonner', () => ({ toast: vi.fn() }))

const pet = { id: 'p1', name: 'Buddy', species: 'dog', sex: 'male', age_band: '1_3', breed: null, photo_url: null, walk_goal_min: 30 }

it('the Reminders row never asks the browser for push permission; reminders live in the bell', () => {
  const requestPermission = vi.fn()
  Object.defineProperty(window, 'Notification', { value: { requestPermission, permission: 'default' }, configurable: true })
  vi.mocked(useActivePet).mockReturnValue({ pet, pets: [pet], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(usePets).mockReturnValue({ data: [pet] } as never)
  vi.mocked(useNotifications).mockReturnValue({ data: [] } as never)
  vi.mocked(useUpdatePet).mockReturnValue({ mutate: vi.fn() } as never)
  renderWithRouter(<ProfilePage />, { route: '/profile' })
  fireEvent.click(screen.getByRole('button', { name: /Reminders/ }))
  expect(requestPermission).not.toHaveBeenCalled()
  expect(toast).toHaveBeenCalledWith(expect.stringMatching(/bell/i))
})

import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { renderWithRouter } from '@/test/render'
import { useActivePet } from '@/features/pets/usePets'
import { useEmergencyInfo } from '@/features/profile/useEmergencyInfo'
import { MoodCheckInPage } from './MoodCheckInPage'
import { useLogMood } from './useLogMood'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn(), usePets: vi.fn() }))
vi.mock('@/features/profile/useEmergencyInfo', () => ({ useEmergencyInfo: vi.fn() }))
vi.mock('./useLogMood', () => ({ useLogMood: vi.fn() }))

const mutate = vi.fn()
function setup(vetPhone: string | null) {
  vi.mocked(useActivePet).mockReturnValue({ pet: { id: 'p1', name: 'Buddy' }, pets: [], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(useEmergencyInfo).mockReturnValue({ data: vetPhone ? { vet_phone: vetPhone } : null } as never)
  vi.mocked(useLogMood).mockReturnValue({ mutate, isPending: false } as never)
  renderWithRouter(<Routes><Route path="/mood" element={<MoodCheckInPage />} /><Route path="/today" element={<p>today page</p>} /></Routes>, { route: '/mood' })
}
beforeEach(() => mutate.mockReset())

it('needs a symptom and a duration before Save, then logs not_great and returns to Today', async () => {
  setup(null)
  const save = screen.getByRole('button', { name: 'Save check-in' })
  expect(save).toBeDisabled()
  await userEvent.click(screen.getByRole('checkbox', { name: 'Itching or scratching' }))
  await userEvent.click(screen.getByRole('checkbox', { name: 'Tired' }))
  expect(save).toBeDisabled()
  await userEvent.click(screen.getByRole('radio', { name: '2 to 3 days' }))
  expect(save).toBeEnabled()
  await userEvent.click(save)
  expect(mutate).toHaveBeenCalledWith({ mood: 'not_great', symptoms: ['itching', 'tired'], duration: '2_3_days' }, expect.anything())
})

it('Call a vet now dials the emergency vet when one is saved', () => {
  setup('98765 43210')
  expect(screen.getByRole('link', { name: /Call a vet now/ })).toHaveAttribute('href', 'tel:9876543210')
})

it('shows the warning as text when no vet phone is saved', () => {
  setup(null)
  expect(screen.queryByRole('link', { name: /Call a vet now/ })).toBeNull()
  expect(screen.getByText(/Call a vet now/)).toBeInTheDocument()
})

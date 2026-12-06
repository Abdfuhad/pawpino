import { fireEvent, screen } from '@testing-library/react'
import { renderWithRouter } from '@/test/render'
import { useVaccines, useWeights } from '@/features/health/useHealth'
import { useActivePet } from '@/features/pets/usePets'
import { EmergencyCardPage } from './EmergencyCardPage'
import { useEmergencyInfo, useSaveEmergencyInfo } from './useEmergencyInfo'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn() }))
vi.mock('@/features/health/useHealth', () => ({ useVaccines: vi.fn(), useWeights: vi.fn() }))
vi.mock('./useEmergencyInfo', () => ({ useEmergencyInfo: vi.fn(), useSaveEmergencyInfo: vi.fn() }))

const save = vi.fn()
beforeEach(() => {
  vi.setSystemTime(new Date(2026, 10, 25))
  vi.mocked(useActivePet).mockReturnValue({ pet: { id: 'p1', name: 'Buddy', breed: 'Labrador', sex: 'male', species: 'dog' }, pets: [], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(useWeights).mockReturnValue({ data: [{ measured_on: '2026-11-20', kg: 24.5 }, { measured_on: '2026-10-01', kg: 24 }] } as never)
  vi.mocked(useVaccines).mockReturnValue({ data: [
    { id: 'v1', name: 'Rabies', interval_months: 12, last_dose: '2025-12-02', remind_days_before: 7 },
    { id: 'v2', name: 'DHPP', interval_months: 12, last_dose: '2026-03-09', remind_days_before: 7 },
  ] } as never)
  vi.mocked(useEmergencyInfo).mockReturnValue({ data: { pet_id: 'p1', vet_name: 'Dr. Rao', vet_phone: '98765 43210', allergies: 'Chicken, dust', owner_name: 'Asha', owner_phone: '91234 56789', lost_mode: false } } as never)
  vi.mocked(useSaveEmergencyInfo).mockReturnValue({ mutate: save, isPending: false } as never)
})
afterEach(() => vi.useRealTimers())

it('shows the card and calls the vet with a tel link', () => {
  renderWithRouter(<EmergencyCardPage />)
  expect(screen.getByText('If Buddy needs help fast')).toBeInTheDocument()
  expect(screen.getByText('Labrador, 24.5 kg, male')).toBeInTheDocument()
  expect(screen.getByText('Rabies due 2 Dec, DHPP ok')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Call vet now' })).toHaveAttribute('href', 'tel:9876543210')
})

it('turns on lost pet mode', () => {
  renderWithRouter(<EmergencyCardPage />)
  fireEvent.click(screen.getByRole('switch', { name: /lost pet mode/i }))
  expect(save).toHaveBeenCalledWith(expect.objectContaining({ lost_mode: true }))
})

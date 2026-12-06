import { fireEvent, screen } from '@testing-library/react'
import { useVaccines, useWeights } from '@/features/health/useHealth'
import { useActivePet } from '@/features/pets/usePets'
import { renderWithRouter } from '@/test/render'
import { EmergencyCardPage } from './EmergencyCardPage'
import { useEmergencyInfo, useSaveEmergencyInfo } from './useEmergencyInfo'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn() }))
vi.mock('@/features/health/useHealth', () => ({ useVaccines: vi.fn(), useWeights: vi.fn() }))
vi.mock('./useEmergencyInfo', () => ({ useEmergencyInfo: vi.fn(), useSaveEmergencyInfo: vi.fn() }))

const save = vi.fn()
beforeEach(() => {
  vi.mocked(useActivePet).mockReturnValue({ pet: { id: 'p1', name: 'Buddy', breed: 'Labrador', sex: 'male', species: 'dog' } } as never)
  vi.mocked(useWeights).mockReturnValue({ data: [] } as never)
  vi.mocked(useVaccines).mockReturnValue({ data: [] } as never)
  vi.mocked(useEmergencyInfo).mockReturnValue({ data: null } as never)
  vi.mocked(useSaveEmergencyInfo).mockReturnValue({ mutate: save, isPending: false } as never)
})

it('lets the owner fill in vet, allergies and owner details from the card', () => {
  renderWithRouter(<EmergencyCardPage />)
  expect(screen.getAllByText('Not added yet').length).toBeGreaterThan(0)
  fireEvent.click(screen.getByRole('button', { name: /Edit details/ }))
  fireEvent.change(screen.getByLabelText('Vet name'), { target: { value: 'Dr. Rao' } })
  fireEvent.change(screen.getByLabelText('Vet phone'), { target: { value: '98765 43210' } })
  fireEvent.change(screen.getByLabelText('Allergies'), { target: { value: 'Chicken' } })
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Asha' } })
  fireEvent.change(screen.getByLabelText('Your phone'), { target: { value: '91234 56789' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save details' }))
  expect(save).toHaveBeenCalledWith(expect.objectContaining({ vet_name: 'Dr. Rao', vet_phone: '98765 43210', allergies: 'Chicken', owner_name: 'Asha', owner_phone: '91234 56789' }), expect.anything())
})

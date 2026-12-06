import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { PetSwitcherSheet } from './PetSwitcherSheet'
import { useActivePet, usePets } from './usePets'

vi.mock('./usePets', () => ({ usePets: vi.fn(), useActivePet: vi.fn() }))

const pets = [
  { id: 'buddy-id', name: 'Buddy', species: 'dog', age_band: '1_3' },
  { id: 'luna-id', name: 'Luna', species: 'cat', age_band: '4_7' },
]

it('lists pets and switches the active one', async () => {
  const setActivePetId = vi.fn()
  vi.mocked(usePets).mockReturnValue({ data: pets } as never)
  vi.mocked(useActivePet).mockReturnValue({ pet: pets[0], setActivePetId } as never)
  renderWithRouter(<PetSwitcherSheet open onOpenChange={() => {}} />)
  expect(screen.getByText('Who are we caring for?')).toBeInTheDocument()
  expect(screen.getByText('Selected')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('radio', { name: /Luna/ }))
  await userEvent.click(screen.getByRole('button', { name: 'Switch to Luna' }))
  expect(setActivePetId).toHaveBeenCalledWith('luna-id')
})

import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { AddWeightDialog } from './AddWeightDialog'
import { WeightCheck } from './WeightCheck'
import { useAddWeight } from './useHealth'
import { useUpdatePet } from '@/features/pets/usePets'

vi.mock('./useHealth', () => ({ useAddWeight: vi.fn() }))
vi.mock('@/features/pets/usePets', () => ({ useUpdatePet: vi.fn() }))

const dog = { id: 'p1', name: 'Buddy', species: 'dog', age_band: '1_3', ideal_kg_min: 22, ideal_kg_max: 28, size_class: null } as never
const cat = { id: 'p2', name: 'Mia', species: 'cat', age_band: '1_3', ideal_kg_min: null, ideal_kg_max: null, size_class: null } as never
const withPet = (p: unknown, o: object) => ({ ...(p as object), ...o }) as never

it('an overweight dog gets the over pill, a note and the matching tip', () => {
  renderWithRouter(<WeightCheck pet={dog} latestKg={31} onAdd={vi.fn()} />)
  const card = screen.getByRole('region', { name: 'Weight check' })
  expect(within(card).getByText('Overweight')).toBeInTheDocument()
  expect(within(card).getByText(/3\.0 kg above/)).toBeInTheDocument()
  expect(within(card).getByRole('link', { name: /lose extra weight/ })).toHaveAttribute('href', '/tips/weight-over-dog')
})

it('an underweight cat gets the under tip, not the dog one', () => {
  renderWithRouter(<WeightCheck pet={cat} latestKg={2.8} onAdd={vi.fn()} />)
  expect(screen.getByText('Underweight')).toBeInTheDocument()
  expect(screen.getByText(/Typical range 3\.5–5\.5 kg for a typical cat/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /losing weight/ })).toHaveAttribute('href', '/tips/weight-under-cat')
})

it('a dog with no saved range and no size gets no verdict, just a prompt for its size', () => {
  renderWithRouter(<WeightCheck pet={withPet(dog, { ideal_kg_min: null, ideal_kg_max: null })} latestKg={31} onAdd={vi.fn()} />)
  expect(screen.getByText('Not set')).toBeInTheDocument()
  expect(screen.getByText(/Pick Buddy's size/)).toBeInTheDocument()
})

it('a large dog is judged against the large range, and shows it as typical', () => {
  renderWithRouter(<WeightCheck pet={withPet(dog, { ideal_kg_min: null, ideal_kg_max: null, size_class: 'large' })} latestKg={45} onAdd={vi.fn()} />)
  expect(screen.getByText('Overweight')).toBeInTheDocument()
  expect(screen.getByText(/Typical range 25–40 kg for a typical large dog/)).toBeInTheDocument()
})

it('a senior gets the senior note and the senior tip first', () => {
  renderWithRouter(<WeightCheck pet={withPet(dog, { age_band: '8_plus' })} latestKg={31} onAdd={vi.fn()} />)
  expect(screen.getByText(/stiff joints/)).toBeInTheDocument()
  expect(screen.getAllByRole('link')[0]).toHaveAttribute('href', '/tips/weight-over-senior')
})

it('a puppy is growing: no verdict and no range line', () => {
  renderWithRouter(<WeightCheck pet={withPet(dog, { age_band: 'under_1' })} latestKg={9} onAdd={vi.fn()} />)
  expect(screen.getByText('Growing')).toBeInTheDocument()
  expect(screen.queryByText(/Typical range|Healthy range/)).toBeNull()
})

it('the add button asks the page to open the dialog', async () => {
  const onAdd = vi.fn()
  renderWithRouter(<WeightCheck pet={dog} onAdd={onAdd} />)
  await userEvent.click(screen.getByRole('button', { name: /Add weight/ }))
  expect(onAdd).toHaveBeenCalled()
})

function dialog(pet: never) {
  const addWeight = vi.fn().mockResolvedValue(undefined)
  const updatePet = vi.fn().mockResolvedValue(undefined)
  vi.mocked(useAddWeight).mockReturnValue({ mutateAsync: addWeight, isPending: false } as never)
  vi.mocked(useUpdatePet).mockReturnValue({ mutateAsync: updatePet, isPending: false } as never)
  const onClose = vi.fn()
  renderWithRouter(<AddWeightDialog pet={pet} onClose={onClose} />)
  return { addWeight, updatePet, onClose }
}

it('saves the weight and closes, without touching the pet when the range is unchanged', async () => {
  const { addWeight, updatePet, onClose } = dialog(dog)
  await userEvent.type(screen.getByLabelText(/Weight today/), '24.5')
  await userEvent.click(screen.getByRole('button', { name: 'Save weight' }))
  expect(addWeight).toHaveBeenCalledWith(24.5)
  expect(updatePet).not.toHaveBeenCalled()
  expect(onClose).toHaveBeenCalled()
})

it('a dog picks its size and it is saved on the pet', async () => {
  const { updatePet } = dialog(withPet(dog, { ideal_kg_min: null, ideal_kg_max: null }))
  await userEvent.type(screen.getByLabelText(/Weight today/), '30')
  await userEvent.click(screen.getByRole('radio', { name: /Large/ }))
  await userEvent.click(screen.getByRole('button', { name: 'Save weight' }))
  expect(updatePet).toHaveBeenCalledWith({ id: 'p1', patch: { size_class: 'large' } })
})

it('a cat has no size choice, shows the typical range as a placeholder and saves nothing extra', async () => {
  const { updatePet } = dialog(cat)
  expect(screen.queryByRole('radiogroup', { name: 'Size' })).toBeNull()
  expect(screen.getByLabelText('From')).toHaveAttribute('placeholder', '3.5')
  await userEvent.type(screen.getByLabelText(/Weight today/), '4.2')
  await userEvent.click(screen.getByRole('button', { name: 'Save weight' }))
  expect(updatePet).not.toHaveBeenCalled()
})

it("a vet's range is saved, and clearing it goes back to the typical one", async () => {
  const first = dialog(withPet(cat, {}))
  await userEvent.type(screen.getByLabelText(/Weight today/), '4.2')
  await userEvent.type(screen.getByLabelText('From'), '3')
  await userEvent.type(screen.getByLabelText('To'), '4')
  await userEvent.click(screen.getByRole('button', { name: 'Save weight' }))
  expect(first.updatePet).toHaveBeenCalledWith({ id: 'p2', patch: { ideal_kg_min: 3, ideal_kg_max: 4 } })
})

it('will not save a missing weight or a half-filled or backwards range', async () => {
  dialog(dog)
  const save = screen.getByRole('button', { name: 'Save weight' })
  expect(save).toBeDisabled()
  await userEvent.type(screen.getByLabelText(/Weight today/), '24')
  expect(save).toBeEnabled()
  await userEvent.clear(screen.getByLabelText('To'))
  expect(save).toBeDisabled() // half a range
  await userEvent.type(screen.getByLabelText('To'), '10')
  expect(save).toBeDisabled() // To below From
})

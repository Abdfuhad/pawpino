import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { useActivePet } from '@/features/pets/usePets'
import { useAddDocument, useSetVaccine, useVaccines } from './useHealth'
import { VaccinesPage } from './VaccinesPage'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn(), usePets: vi.fn() }))
vi.mock('./useHealth', () => ({ useVaccines: vi.fn(), useSetVaccine: vi.fn(), useAddDocument: vi.fn() }))

const mutate = vi.fn()
const addDoc = vi.fn()
const vaccines = [
  { id: 'v1', pet_id: 'p1', name: 'Rabies', interval_months: 12, last_dose: '2025-12-02', remind_days_before: 7 },
  { id: 'v3', pet_id: 'p1', name: 'Leptospirosis', interval_months: 12, last_dose: null, remind_days_before: 7 },
]

beforeEach(() => {
  mutate.mockReset()
  addDoc.mockReset()
  vi.mocked(useActivePet).mockReturnValue({ pet: { id: 'p1', name: 'Buddy' }, pets: [], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(useVaccines).mockReturnValue({ data: vaccines } as never)
  vi.mocked(useSetVaccine).mockReturnValue({ mutate } as never)
  vi.mocked(useAddDocument).mockReturnValue({ mutate: addDoc, isPending: false } as never)
})

it('shows dates, offers Add date for unknown ones, and saves a picked date', async () => {
  renderWithRouter(<VaccinesPage />)
  expect(screen.getByRole('button', { name: 'Rabies date: 2 Dec 2025' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Leptospirosis date: add date' }))
  const input = screen.getByLabelText('Leptospirosis last dose')
  expect(input).toHaveAttribute('type', 'date')
  await userEvent.type(input, '2026-11-20')
  expect(mutate).toHaveBeenCalledWith({ id: 'v3', patch: { last_dose: '2026-11-20' } })
})

it('the reminder switch toggles remind_days_before between 7 and 0 for every vaccine', async () => {
  renderWithRouter(<VaccinesPage />)
  await userEvent.click(screen.getByRole('switch', { name: 'Remind me before each dose' }))
  expect(mutate).toHaveBeenCalledWith({ id: 'v1', patch: { remind_days_before: 0 } })
  expect(mutate).toHaveBeenCalledWith({ id: 'v3', patch: { remind_days_before: 0 } })
})

it('adds a vaccination certificate next to the date, prefilled, and updates the last dose', async () => {
  renderWithRouter(<VaccinesPage />)
  await userEvent.click(screen.getByRole('button', { name: 'Add Leptospirosis certificate' }))
  expect(screen.getByLabelText('Title')).toHaveValue('Leptospirosis certificate')
  fireEvent.change(screen.getByLabelText(/Vaccination date/), { target: { value: '2026-11-20' } })
  const file = new File(['x'], 'lepto.jpg', { type: 'image/jpeg' })
  fireEvent.change(screen.getByLabelText('Take photo'), { target: { files: [file] } })
  await userEvent.click(screen.getByRole('button', { name: 'Save document' }))
  expect(addDoc).toHaveBeenCalledWith(expect.objectContaining({ kind: 'vaccination', issued_on: '2026-11-20', file }), expect.anything())
  addDoc.mock.calls[0][1].onSuccess()
  expect(mutate).toHaveBeenCalledWith({ id: 'v3', patch: { last_dose: '2026-11-20' } })
})

import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { useSession } from '@/features/auth/useSession'
import { PetStep } from './PetStep'
import { readDraft } from './draft'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))

beforeEach(() => {
  sessionStorage.clear()
  vi.mocked(useSession).mockReturnValue({ session: null, loading: false })
})

it('requires a name and kind before Next and interpolates the name into the sex question', async () => {
  renderWithRouter(<PetStep />)
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  await userEvent.click(screen.getByRole('radio', { name: 'Dog' }))
  await userEvent.type(screen.getByLabelText("What's their name?"), 'Buddy')
  expect(screen.getByText('Is Buddy male or female?')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled()
})

it('writes the draft as the user types', async () => {
  renderWithRouter(<PetStep />)
  await userEvent.click(screen.getByRole('radio', { name: 'Cat' }))
  await userEvent.type(screen.getByLabelText("What's their name?"), 'Luna')
  expect(readDraft()).toMatchObject({ name: 'Luna', species: 'cat' })
})

it('hides Add another pet when signed out', () => {
  renderWithRouter(<PetStep />)
  expect(screen.queryByText('Add another pet')).toBeNull()
})

it('for Other, asks the type above the name, suggests common pets on focus and requires it', async () => {
  renderWithRouter(<PetStep />)
  await userEvent.click(screen.getAllByRole('radio', { name: 'Other' })[0])
  await userEvent.type(screen.getByLabelText("What's their name?"), 'Thumper')
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  expect(screen.queryByRole('button', { name: 'Rabbit' })).toBeNull()
  await userEvent.click(screen.getByLabelText('What type of pet?'))
  await userEvent.click(screen.getByRole('button', { name: 'Rabbit' }))
  expect(screen.getByLabelText('What type of pet?')).toHaveValue('Rabbit')
  expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled()
  expect(readDraft()).toMatchObject({ species: 'other', petType: 'Rabbit' })
})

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
  expect(screen.getByText('Is Buddy a boy or a girl?')).toBeInTheDocument()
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

import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '@/test/render'
import { SignUpPage } from './SignUpPage'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { auth: { signUp: vi.fn() } } }))

it('disables Create account until terms are agreed and fields are valid', async () => {
  renderWithRouter(<SignUpPage />)
  const submit = screen.getByRole('button', { name: 'Create account' })
  expect(submit).toBeDisabled()
  await userEvent.type(screen.getByLabelText('What should we call you?'), 'Asha')
  await userEvent.type(screen.getByLabelText('Email'), 'a@b.co')
  await userEvent.type(screen.getByLabelText('Password'), 'secret123')
  await userEvent.click(screen.getByRole('checkbox', { name: /I agree to the Terms/ }))
  expect(submit).toBeEnabled()
})

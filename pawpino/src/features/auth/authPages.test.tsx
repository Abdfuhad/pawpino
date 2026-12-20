import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { renderWithRouter } from '@/test/render'
import { signInWithEmail, signUpWithEmail } from './authApi'
import { ForgotPasswordPage } from './ForgotPasswordPage'
import { LoginPage } from './LoginPage'
import { SignUpPage } from './SignUpPage'

vi.mock('./authApi', () => ({ signInWithEmail: vi.fn(), signUpWithEmail: vi.fn() }))
vi.mock('sonner', () => ({ toast: vi.fn() }))

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

it('logs in and lands on Today', async () => {
  vi.mocked(signInWithEmail).mockResolvedValue()
  renderWithRouter(<Routes><Route path="/login" element={<LoginPage />} /><Route path="/today" element={<p>today</p>} /></Routes>, { route: '/login' })
  const btn = screen.getByRole('button', { name: 'Log in' })
  expect(btn).toBeDisabled()
  type('Email', 'a@b.co'); type('Password', 'pawpino123')
  fireEvent.click(btn)
  expect(await screen.findByText('today')).toBeInTheDocument()
  expect(signInWithEmail).toHaveBeenCalledWith({ email: 'a@b.co', password: 'pawpino123' })
})

it('shows the auth error and keeps OAuth as coming soon', async () => {
  vi.mocked(signInWithEmail).mockRejectedValue(new Error('Invalid login credentials'))
  renderWithRouter(<LoginPage />, { route: '/login' })
  type('Email', 'a@b.co'); type('Password', 'x')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid login credentials')
  fireEvent.click(screen.getByRole('button', { name: /Continue with Google/ }))
  expect(toast).toHaveBeenCalledWith('Google sign-in is coming soon. Use your email for now.')
})

it('signs up with a name and goes to the care card', async () => {
  vi.mocked(signUpWithEmail).mockResolvedValue()
  renderWithRouter(<Routes><Route path="/signup" element={<SignUpPage />} /><Route path="/setup/card" element={<p>card</p>} /></Routes>, { route: '/signup' })
  type('What should we call you?', 'Asha'); type('Email', 'a@b.co'); type('Password', 'pawpino123')
  fireEvent.click(screen.getByRole('button', { name: 'Show' }))
  fireEvent.click(screen.getByRole('checkbox'))
  fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
  expect(await screen.findByText('card')).toBeInTheDocument()
  expect(signUpWithEmail).toHaveBeenCalledWith({ name: 'Asha', email: 'a@b.co', password: 'pawpino123' })
})

it('forgot password is UI only and confirms locally', async () => {
  renderWithRouter(<ForgotPasswordPage />, { route: '/forgot' })
  type('Email', 'a@b.co')
  fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }))
  await waitFor(() => expect(screen.getByText('Check your inbox')).toBeInTheDocument())
  expect(screen.getByRole('link', { name: 'Back to log in' })).toHaveAttribute('href', '/login')
})

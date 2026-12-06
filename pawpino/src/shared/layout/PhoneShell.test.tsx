import { render, screen } from '@testing-library/react'
import { PhoneShell } from './PhoneShell'

it('renders children inside a 390px max-width column', () => {
  render(<PhoneShell><p>hi</p></PhoneShell>)
  const shell = screen.getByTestId('phone-shell')
  expect(shell).toHaveClass('max-w-[390px]')
  expect(screen.getByText('hi')).toBeInTheDocument()
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChoiceChip } from './ChoiceChip'

it('exposes radio semantics and toggles on click', async () => {
  const onSelect = vi.fn()
  render(<ChoiceChip mode="radio" label="Dog" selected={false} onSelect={onSelect} />)
  const chip = screen.getByRole('radio', { name: 'Dog' })
  expect(chip).toHaveAttribute('aria-checked', 'false')
  await userEvent.click(chip)
  expect(onSelect).toHaveBeenCalledOnce()
})

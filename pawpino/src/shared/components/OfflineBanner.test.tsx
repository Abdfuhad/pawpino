import { act, render, screen } from '@testing-library/react'
import { OfflineBanner } from './OfflineBanner'

it('shows the offline copy when the browser goes offline', () => {
  Object.defineProperty(navigator, 'onLine', { value: true, configurable: true })
  render(<OfflineBanner />)
  expect(screen.queryByText("You're offline")).toBeNull()
  act(() => {
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true })
    window.dispatchEvent(new Event('offline'))
  })
  expect(screen.getByText("You're offline")).toBeInTheDocument()
})

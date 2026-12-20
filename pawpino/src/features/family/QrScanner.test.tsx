import { render, screen, waitFor } from '@testing-library/react'
import { QrScanner } from './QrScanner'

afterEach(() => { delete (window as { BarcodeDetector?: unknown }).BarcodeDetector })

it('explains when the browser cannot scan', () => {
  render(<QrScanner onScan={vi.fn()} />)
  expect(screen.getByRole('alert')).toHaveTextContent('paste it below')
})

it('reports the first QR code it reads and releases the camera', async () => {
  const stop = vi.fn()
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop }] }) } })
  Object.defineProperty(HTMLVideoElement.prototype, 'videoWidth', { configurable: true, get: () => 640 })
  ;(window as unknown as { BarcodeDetector: unknown }).BarcodeDetector = class { detect = vi.fn().mockResolvedValue([{ rawValue: 'hello' }]) }
  const onScan = vi.fn()
  const { unmount } = render(<QrScanner onScan={onScan} />)
  await waitFor(() => expect(onScan).toHaveBeenCalledWith('hello'))
  unmount()
  expect(stop).toHaveBeenCalled()
})

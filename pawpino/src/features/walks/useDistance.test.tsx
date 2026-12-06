import { act, renderHook } from '@testing-library/react'
import { useDistance } from './useDistance'

type Cb = (p: { coords: GeolocationCoordinates }) => void
let onFix: Cb
const geo = { watchPosition: vi.fn((ok: Cb) => { onFix = ok; return 7 }), clearWatch: vi.fn() }
const fix = (latitude: number, longitude: number, accuracy = 5) => ({ coords: { latitude, longitude, accuracy } as GeolocationCoordinates })

beforeEach(() => Object.defineProperty(navigator, 'geolocation', { value: geo, configurable: true }))

it('sums distance between good fixes and ignores poor ones', () => {
  const { result, unmount } = renderHook(() => useDistance(true))
  expect(result.current).toBe(0)
  act(() => onFix(fix(0, 0)))
  act(() => onFix(fix(0, 0.001, 80)))
  act(() => onFix(fix(0, 0.001)))
  expect(result.current).toBeCloseTo(111.2, 0)
  unmount()
  expect(geo.clearWatch).toHaveBeenCalledWith(7)
})

it('does not watch while paused', () => {
  geo.watchPosition.mockClear()
  renderHook(() => useDistance(false))
  expect(geo.watchPosition).not.toHaveBeenCalled()
})

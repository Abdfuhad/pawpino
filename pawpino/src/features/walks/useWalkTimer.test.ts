import { act, renderHook } from '@testing-library/react'
import { getActiveWalk, pauseWalk, resumeWalk, startWalk } from './activeWalkStore'
import { useWalkTimer } from './useWalkTimer'

beforeEach(() => { localStorage.clear(); vi.useFakeTimers({ now: 1_000_000 }) })
afterEach(() => vi.useRealTimers())

it('excludes paused time from elapsed', () => {
  startWalk('p1')
  vi.advanceTimersByTime(60_000); pauseWalk()
  vi.advanceTimersByTime(30_000); resumeWalk()
  vi.advanceTimersByTime(10_000)
  const { result } = renderHook(() => useWalkTimer(getActiveWalk()!))
  expect(result.current.elapsedS).toBe(70)
  expect(result.current.paused).toBe(false)
})

it('ticks once a second while running and holds while paused', () => {
  startWalk('p1')
  const { result, rerender } = renderHook(() => useWalkTimer(getActiveWalk()!))
  act(() => { vi.advanceTimersByTime(3_000) })
  expect(result.current.elapsedS).toBe(3)
  pauseWalk(); rerender()
  act(() => { vi.advanceTimersByTime(5_000) })
  expect(result.current.elapsedS).toBe(3)
  expect(result.current.paused).toBe(true)
})

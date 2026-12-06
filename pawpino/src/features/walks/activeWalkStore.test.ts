import { addMoment, endWalk, getActiveWalk, pauseWalk, resumeWalk, startWalk } from './activeWalkStore'

beforeEach(() => { localStorage.clear(); vi.useRealTimers() })

it('survives a reload', () => {
  startWalk('p1')
  expect(getActiveWalk()?.petId).toBe('p1')
  expect(JSON.parse(localStorage.getItem('pawpino.activeWalk')!)).toMatchObject({ petId: 'p1', pausedAt: null, stops: 0, moments: [] })
})

it('returns null for corrupt storage', () => {
  localStorage.setItem('pawpino.activeWalk', '{bad')
  expect(getActiveWalk()).toBeNull()
})

it('counts potty and water moments as stops, photos not', () => {
  startWalk('p1')
  addMoment('potty'); addMoment('water'); addMoment('photo')
  expect(getActiveWalk()?.stops).toBe(2)
  expect(getActiveWalk()?.moments).toHaveLength(3)
})

it('pause then resume accumulates paused time', () => {
  vi.useFakeTimers({ now: 1_000_000 })
  startWalk('p1')
  vi.advanceTimersByTime(60_000); pauseWalk()
  vi.advanceTimersByTime(30_000); resumeWalk()
  expect(getActiveWalk()).toMatchObject({ pausedAt: null, pausedTotalMs: 30_000 })
})

it('endWalk returns the walk and clears storage', () => {
  startWalk('p1')
  const w = endWalk()
  expect(w?.petId).toBe('p1')
  expect(getActiveWalk()).toBeNull()
})

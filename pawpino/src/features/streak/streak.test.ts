import { completeDays, computeStreak, weekOf } from './streak'
import type { TaskLogRow } from '@/shared/lib/database.types'

it('counts consecutive complete days ending today or yesterday', () => {
  expect(computeStreak(new Set(['2026-12-03', '2026-12-04', '2026-12-05']), '2026-12-06').current).toBe(3) // today still open
  expect(computeStreak(new Set(['2026-12-04', '2026-12-05', '2026-12-06']), '2026-12-06').current).toBe(3)
  expect(computeStreak(new Set(['2026-12-01', '2026-12-02']), '2026-12-06').current).toBe(0)
  expect(computeStreak(new Set(), '2026-12-06')).toEqual({ current: 0, best: 0 })
})

it('finds the best run anywhere in the history', () => {
  expect(computeStreak(new Set(['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-12-05']), '2026-12-06').best).toBe(4)
})

it('works across a month boundary', () => {
  expect(computeStreak(new Set(['2026-11-30', '2026-12-01']), '2026-12-01').current).toBe(2)
})

const log = (task_id: string, done_on: string, status: 'done' | 'skipped' = 'done'): TaskLogRow => ({ id: '', task_id, pet_id: '', done_on, status, done_at: '' })

it('a day is complete only when every task has a done log', () => {
  const days = completeDays([log('a', '2026-12-05'), log('b', '2026-12-05'), log('a', '2026-12-06'), log('b', '2026-12-06', 'skipped')], 2)
  expect([...days]).toEqual(['2026-12-05'])
  expect(completeDays([log('a', '2026-12-05')], 0).size).toBe(0)
})

it('weekOf gives Monday..Sunday of the week containing today', () => {
  const w = weekOf('2026-12-06', new Set(['2026-12-01', '2026-12-02'])) // Sunday
  expect(w.map((d) => d.date)).toEqual(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'])
  expect(w.map((d) => d.done)).toEqual([false, true, true, false, false, false, false])
  expect(w[6].isToday).toBe(true)
})

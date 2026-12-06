import type { TaskLogRow } from '@/shared/lib/database.types'
import { addDays, fromLocalDate, toLocalDate } from '@/shared/lib/dates'
import type { WeekDay } from './useStreak'

/** Days (YYYY-MM-DD) on which every one of the pet's tasks has a `done` log. */
export function completeDays(logs: TaskLogRow[], taskCount: number): Set<string> {
  const out = new Set<string>()
  if (taskCount === 0) return out
  const perDay = new Map<string, Set<string>>()
  for (const l of logs) {
    if (l.status !== 'done') continue
    const s = perDay.get(l.done_on) ?? new Set<string>()
    s.add(l.task_id)
    perDay.set(l.done_on, s)
  }
  for (const [day, tasks] of perDay) if (tasks.size >= taskCount) out.add(day)
  return out
}

/** Current run ends today or yesterday (today is still open); best is the longest run anywhere. */
export function computeStreak(days: Set<string>, today: string): { current: number; best: number } {
  let current = 0
  let cursor = days.has(today) ? today : addDays(today, -1)
  while (days.has(cursor)) {
    current++
    cursor = addDays(cursor, -1)
  }
  let best = 0
  const sorted = [...days].sort()
  let run = 0
  for (let i = 0; i < sorted.length; i++) {
    run = i > 0 && addDays(sorted[i - 1], 1) === sorted[i] ? run + 1 : 1
    best = Math.max(best, run)
  }
  return { current, best }
}

/** Monday..Sunday of the week containing `today`. */
export function weekOf(today: string, days: Set<string>): WeekDay[] {
  const d = fromLocalDate(today)
  const offset = (d.getDay() + 6) % 7 // Monday = 0
  const monday = addDays(today, -offset)
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i)
    return { date, done: days.has(date), isToday: date === today }
  })
}

export { toLocalDate }

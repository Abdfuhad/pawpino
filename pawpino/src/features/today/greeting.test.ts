import { greetingFor, nextTask } from './greeting'
import type { TodayTask } from './tasksApi'

it('greets by hour', () => {
  expect(greetingFor(8)).toBe('Good morning')
  expect(greetingFor(13)).toBe('Good afternoon')
  expect(greetingFor(19)).toBe('Good evening')
  expect(greetingFor(0)).toBe('Good morning')
})

const t = (id: string, time: string, status?: 'done' | 'skipped'): TodayTask =>
  ({ id, pet_id: 'p', kind: 'meal', title: id, scheduled_time: time, sort: 0, created_at: '', frequency: 'daily', weekday: null, weekdays: null, on_date: null, log: status ? { id: 'l', task_id: id, pet_id: 'p', done_on: '', status, done_at: '' } : null })

it('nextTask skips done and skipped tasks and returns the earliest open one', () => {
  expect(nextTask([t('a', '08:00', 'done'), t('b', '08:30', 'skipped'), t('c', '18:30')])?.id).toBe('c')
  expect(nextTask([t('a', '08:00', 'done')])).toBeUndefined()
  expect(nextTask([])).toBeUndefined()
})

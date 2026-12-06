import type { TodayTask } from './tasksApi'

export function greetingFor(hour: number): 'Good morning' | 'Good afternoon' | 'Good evening' {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

/** The earliest task without a log (done or skipped both count as handled). */
export function nextTask(tasks: TodayTask[]): TodayTask | undefined {
  return tasks.find((t) => !t.log)
}

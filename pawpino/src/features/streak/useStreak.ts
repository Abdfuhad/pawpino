import { useQuery } from '@tanstack/react-query'
import type { TaskLogRow } from '@/shared/lib/database.types'
import { addDays, toLocalDate } from '@/shared/lib/dates'
import { queryKeys } from '@/shared/lib/queryKeys'
import { supabase } from '@/shared/lib/supabase'
import { completeDays, computeStreak, weekOf } from './streak'

export type WeekDay = { date: string; done: boolean; isToday: boolean }
export type Streak = { current: number; best: number; week: WeekDay[]; month: Set<string>; today: string; ready: boolean }

const LOOKBACK_DAYS = 60

async function fetchStreakInput(petId: string) {
  const since = addDays(toLocalDate(), -LOOKBACK_DAYS)
  const [logs, tasks] = await Promise.all([
    supabase.from('task_logs').select().eq('pet_id', petId).gte('done_on', since),
    supabase.from('tasks').select('id').eq('pet_id', petId).eq('frequency', 'daily'),
  ])
  if (logs.error) throw new Error(logs.error.message)
  if (tasks.error) throw new Error(tasks.error.message)
  // Weekly tasks are not due every day, so neither they nor their logs count toward a complete day.
  const dailyIds = new Set((tasks.data ?? []).map((t) => t.id))
  return { logs: ((logs.data ?? []) as TaskLogRow[]).filter((l) => dailyIds.has(l.task_id)), taskCount: dailyIds.size }
}

export function useStreak(petId: string | undefined): Streak {
  const today = toLocalDate()
  const { data, isSuccess } = useQuery({
    queryKey: [...queryKeys.tasks.logs(petId ?? ''), 'streak', today],
    queryFn: () => fetchStreakInput(petId!),
    enabled: !!petId,
  })
  const days = data ? completeDays(data.logs, data.taskCount) : new Set<string>()
  return { ...computeStreak(days, today), week: weekOf(today, days), month: days, today, ready: isSuccess }
}

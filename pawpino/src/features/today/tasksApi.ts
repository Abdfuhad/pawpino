import type { LogStatus, TaskLogRow, TaskRow } from '@/shared/lib/database.types'
import { supabase } from '@/shared/lib/supabase'

export type TodayTask = TaskRow & { log: TaskLogRow | null }

export async function fetchTodayTasks(petId: string, date: string): Promise<TodayTask[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*, task_logs(*)')
    .eq('pet_id', petId)
    .eq('task_logs.done_on', date)
    .order('scheduled_time')
  if (error) throw new Error(error.message)
  const rows = (data ?? []) as unknown as (TaskRow & { task_logs: TaskLogRow[] })[]
  return rows
    .map(({ task_logs, ...task }) => ({ ...task, log: task_logs?.[0] ?? null }))
    .sort((a, b) => a.scheduled_time.localeCompare(b.scheduled_time))
}

export async function upsertTaskLog(input: { taskId: string; petId: string; date: string; status: LogStatus }) {
  const { error } = await supabase
    .from('task_logs')
    .upsert({ task_id: input.taskId, pet_id: input.petId, done_on: input.date, status: input.status }, { onConflict: 'task_id,done_on' })
  if (error) throw new Error(error.message)
}

export async function deleteTaskLog(taskId: string, date: string) {
  const { error } = await supabase.from('task_logs').delete().eq('task_id', taskId).eq('done_on', date)
  if (error) throw new Error(error.message)
}

/** A dropped connection, as opposed to the server refusing the write. */
export function isNetworkError(e: unknown): boolean {
  return e instanceof TypeError || (e instanceof Error && /fetch|network/i.test(e.message))
}

import type { LogStatus, TaskFrequency, TaskKind, TaskLogRow, TaskRow } from '@/shared/lib/database.types'
import { fromLocalDate } from '@/shared/lib/dates'
import { supabase } from '@/shared/lib/supabase'

export type TodayTask = TaskRow & { log: TaskLogRow | null }

export async function fetchTodayTasks(petId: string, date: string): Promise<TodayTask[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*, task_logs!task_logs_task_id_fkey(*)')
    .eq('pet_id', petId)
    .eq('task_logs.done_on', date)
    .order('scheduled_time')
  if (error) throw new Error(error.message)
  const rows = (data ?? []) as unknown as (TaskRow & { task_logs: TaskLogRow[] })[]
  const weekday = fromLocalDate(date).getDay()
  return rows
    .filter((t) => isDueOn(t, date, weekday))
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

/** Rows from before the 0004 migration have no frequency and count as daily. */
function isDueOn(t: Pick<TaskRow, 'frequency' | 'weekday' | 'weekdays' | 'on_date'>, date: string, weekday: number): boolean {
  if (t.frequency === 'once') return t.on_date === date
  if (t.frequency === 'weekly') return t.weekday === weekday
  if (t.frequency === 'custom') return !!t.weekdays?.includes(weekday)
  return true
}

export type NewTask = { title: string; kind: TaskKind; time: string; frequency?: TaskFrequency; weekday?: number; weekdays?: number[]; onDate?: string }

export async function addTask(input: NewTask & { petId: string }) {
  // Repeat columns are only sent for weekly/custom, so daily tasks still save before the migrations are applied.
  const repeat =
    input.frequency === 'weekly' ? { frequency: 'weekly' as const, weekday: input.weekday }
    : input.frequency === 'custom' ? { frequency: 'custom' as const, weekdays: input.weekdays }
    : input.frequency === 'once' ? { frequency: 'once' as const, on_date: input.onDate }
    : {}
  const { error } = await supabase
    .from('tasks')
    .insert({ pet_id: input.petId, title: input.title.trim(), kind: input.kind, scheduled_time: input.time, ...repeat })
  if (error) throw new Error(error.message)
}

export async function deleteTask(id: string) {
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

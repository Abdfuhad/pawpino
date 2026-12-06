import { upsertTaskLog } from '@/features/today/tasksApi'
import type { WalkRow } from '@/shared/lib/database.types'
import { toLocalDate } from '@/shared/lib/dates'
import { supabase } from '@/shared/lib/supabase'
import { elapsedSeconds, type ActiveWalk } from './activeWalkStore'

export type Walk = WalkRow

export async function saveWalk(walk: ActiveWalk, distanceM: number): Promise<Walk> {
  const now = Date.now()
  const { data, error } = await supabase
    .from('walks')
    .insert({
      pet_id: walk.petId,
      started_at: new Date(walk.startedAt).toISOString(),
      ended_at: new Date(now).toISOString(),
      duration_s: elapsedSeconds(walk, now),
      distance_m: Math.round(distanceM),
      stops: walk.stops,
    })
    .select()
    .single()
  if (error) throw new Error(error.message)
  const saved = data as Walk
  if (walk.moments.length) {
    await supabase.from('walk_moments').insert(walk.moments.map((m) => ({ walk_id: saved.id, kind: m.kind, at: new Date(m.at).toISOString() })))
  }
  await markWalkTaskDone(walk.petId)
  return saved
}

/** Today's walk task, if there is one, counts as done. */
async function markWalkTaskDone(petId: string) {
  const { data } = await supabase.from('tasks').select('id').eq('pet_id', petId).eq('kind', 'walk').limit(1)
  const task = data?.[0]
  if (task) await upsertTaskLog({ taskId: task.id, petId, date: toLocalDate(), status: 'done' })
}

export async function fetchWalk(id: string): Promise<Walk> {
  const { data, error } = await supabase.from('walks').select().eq('id', id).single()
  if (error) throw new Error(error.message)
  return data as Walk
}

export async function updateWalkNote(id: string, note: string) {
  const { error } = await supabase.from('walks').update({ note }).eq('id', id)
  if (error) throw new Error(error.message)
}

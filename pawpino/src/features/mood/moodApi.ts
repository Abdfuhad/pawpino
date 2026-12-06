import type { Mood, MoodLogRow, SymptomDuration } from '@/shared/lib/database.types'
import { addDays, toLocalDate } from '@/shared/lib/dates'
import { supabase } from '@/shared/lib/supabase'

export type MoodInput = { mood: Mood; symptoms?: string[]; duration?: SymptomDuration }

export async function upsertMood(petId: string, input: MoodInput, date = toLocalDate()) {
  const { error } = await supabase
    .from('mood_logs')
    .upsert({ pet_id: petId, logged_on: date, mood: input.mood, symptoms: input.symptoms ?? [], duration: input.duration ?? null }, { onConflict: 'pet_id,logged_on' })
  if (error) throw new Error(error.message)
}

export async function fetchRecentMoods(petId: string, days: number): Promise<MoodLogRow[]> {
  const { data, error } = await supabase
    .from('mood_logs')
    .select()
    .eq('pet_id', petId)
    .gte('logged_on', addDays(toLocalDate(), -days))
    .order('logged_on', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as MoodLogRow[]
}

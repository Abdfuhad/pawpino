// Minimal until Task 11 replaces it with the Supabase mutation.
import type { Mood, SymptomDuration } from '@/shared/lib/database.types'
export type MoodInput = { mood: Mood; symptoms?: string[]; duration?: SymptomDuration }
export function useLogMood(_petId: string | undefined) {
  return { mutate: (_input: MoodInput) => {}, isPending: false }
}

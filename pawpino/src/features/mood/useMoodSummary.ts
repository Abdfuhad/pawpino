import { useQuery } from '@tanstack/react-query'
import type { MoodLogRow } from '@/shared/lib/database.types'
import { queryKeys } from '@/shared/lib/queryKeys'
import { fetchRecentMoods } from './moodApi'

export type MoodSummary = { happy: number; sleepy: number; itchy: number; notGreat: number; label: string; detail: string }

export function summarizeMoods(logs: MoodLogRow[]): MoodSummary {
  const c = { happy: 0, sleepy: 0, itchy: 0, notGreat: 0 }
  for (const l of logs) {
    if (l.mood === 'not_great') c.notGreat++
    else c[l.mood]++
  }
  if (logs.length === 0) return { ...c, label: 'No check-ins yet', detail: 'Tap a mood on Today' }
  const parts = [c.happy && `${c.happy} happy`, c.sleepy && `${c.sleepy} sleepy`, c.itchy && `${c.itchy} itchy`, c.notGreat && `${c.notGreat} not great`].filter(Boolean)
  return { ...c, label: c.happy * 2 >= logs.length ? 'Mostly happy' : 'Mixed week', detail: parts.join(', ') }
}

export function useMoodSummary(petId: string | undefined, days = 7) {
  const q = useQuery({
    queryKey: [...queryKeys.mood.byPet(petId ?? ''), days],
    queryFn: () => fetchRecentMoods(petId!, days),
    enabled: !!petId,
  })
  return { ...q, summary: summarizeMoods(q.data ?? []) }
}

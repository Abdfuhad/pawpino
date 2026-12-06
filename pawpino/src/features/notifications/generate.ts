import { vaccineStatus } from '@/features/health/vaccines'
import type { Pet } from '@/features/pets/petsApi'
import { formatDate } from '@/shared/lib/dates'
import type { Database, NotificationRow, VaccineRow } from '@/shared/lib/database.types'

export type NotificationInsert = Omit<Database['public']['Tables']['notifications']['Insert'], 'user_id'>

const STREAK_EVERY = 4

/** Pure: what should be in the inbox today that isn't yet. Deduped by kind + title + body. */
export function generateNotifications({ pet, vaccines, streak, today, existing }: {
  pet: Pet; vaccines: VaccineRow[]; streak: number; today: string; existing: Pick<NotificationRow, 'kind' | 'title' | 'body'>[]
}): NotificationInsert[] {
  const id = (n: { kind: string; title: string; body?: string | null }) => `${n.kind}|${n.title}|${n.body ?? ''}`
  const seen = new Set(existing.map(id))
  const fresh: NotificationInsert[] = []
  for (const v of vaccines) {
    const s = vaccineStatus(v, today)
    if (s.state === 'due_soon') fresh.push({ kind: 'vaccine', title: `${v.name} shot due soon`, body: `${formatDate(s.nextDose!)}, book a visit for ${pet.name}` })
  }
  if (streak > 0 && streak % STREAK_EVERY === 0) fresh.push({ kind: 'streak', title: `${streak} day streak!`, body: `${pet.name} and you, ${streak} days running. Keep it going tomorrow` })
  return fresh.filter((n) => !seen.has(id(n)))
}

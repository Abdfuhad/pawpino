import type { VaccineRow } from '@/shared/lib/database.types'
import { addMonths, daysBetween, formatDate } from '@/shared/lib/dates'

export type VaccineState = 'unknown' | 'due_soon' | 'overdue' | 'up_to_date'

export function vaccineStatus(v: Pick<VaccineRow, 'last_dose' | 'interval_months' | 'remind_days_before'>, today: string): { state: VaccineState; nextDose: string | null } {
  if (!v.last_dose) return { state: 'unknown', nextDose: null }
  const nextDose = addMonths(v.last_dose, v.interval_months)
  const days = daysBetween(today, nextDose)
  if (days < 0) return { state: 'overdue', nextDose }
  if (days <= v.remind_days_before) return { state: 'due_soon', nextDose }
  return { state: 'up_to_date', nextDose }
}

export const STATE_LABEL: Record<VaccineState, string> = { unknown: 'Add date', due_soon: 'Due soon', overdue: 'Overdue', up_to_date: 'Up to date' }

/** "Rabies due 10 Dec, DHPP ok" — vaccines with a date only, for the emergency card. */
export function vaccineSummary(vaccines: VaccineRow[], today: string): string {
  const parts = vaccines
    .map((v) => ({ v, s: vaccineStatus(v, today) }))
    .filter(({ s }) => s.state !== 'unknown')
    .map(({ v, s }) => (s.state === 'up_to_date' ? `${v.name} ok` : `${v.name} ${s.state === 'overdue' ? 'overdue' : 'due'} ${formatDate(s.nextDose!, { day: 'numeric', month: 'short' })}`))
  return parts.length ? parts.join(', ') : 'No dates yet'
}

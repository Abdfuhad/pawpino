import { formatDate, toLocalDate } from '@/shared/lib/dates'

export const EXPIRING_DAYS = 30
const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T00:00:00`); d.setDate(d.getDate() + n); return toLocalDate(d) }

/** Expiry line for a document, flagged when it has expired or runs out within 30 days. */
export function expiryNote(expires: string | null, today: string): { text: string; warn: boolean } | null {
  if (!expires) return null
  if (expires < today) return { text: `Expired ${formatDate(expires)}`, warn: true }
  return { text: `Expires ${formatDate(expires)}`, warn: expires <= addDays(today, EXPIRING_DAYS) }
}

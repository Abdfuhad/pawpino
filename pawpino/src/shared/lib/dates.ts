const pad = (n: number) => String(n).padStart(2, '0')

/** Local calendar date as YYYY-MM-DD. Never use toISOString() for "today". */
export function toLocalDate(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Parse YYYY-MM-DD as a local date (midnight). */
export function fromLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** '18:30:00' → '6:30 pm' */
export function formatTime(t: string): string {
  const [h, m] = t.split(':').map(Number)
  const suffix = h < 12 ? 'am' : 'pm'
  const hour = h % 12 === 0 ? 12 : h % 12
  return `${hour}:${pad(m)} ${suffix}`
}

/** Add months to YYYY-MM-DD, clamping to the last day of the target month. */
export function addMonths(iso: string, n: number): string {
  const d = fromLocalDate(iso)
  const day = d.getDate()
  d.setDate(1)
  d.setMonth(d.getMonth() + n)
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  d.setDate(Math.min(day, last))
  return toLocalDate(d)
}

/** Whole days from a to b (b − a). */
export function daysBetween(a: string, b: string): number {
  return Math.round((fromLocalDate(b).getTime() - fromLocalDate(a).getTime()) / 86_400_000)
}

export function addDays(iso: string, n: number): string {
  const d = fromLocalDate(iso)
  d.setDate(d.getDate() + n)
  return toLocalDate(d)
}

/** '2026-12-02' → '2 Dec 2026' */
export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }): string {
  return fromLocalDate(iso).toLocaleDateString('en-GB', opts)
}

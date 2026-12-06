import { z } from 'zod'
import type { MomentKind } from '@/shared/lib/database.types'

const KEY = 'pawpino.activeWalk'

const schema = z.object({
  petId: z.string(),
  startedAt: z.number(),
  pausedAt: z.number().nullable(),
  pausedTotalMs: z.number(),
  stops: z.number(),
  moments: z.array(z.object({ kind: z.enum(['potty', 'water', 'photo']), at: z.number() })),
})
export type ActiveWalk = z.infer<typeof schema>

const listeners = new Set<() => void>()
export const subscribeActiveWalk = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb) } }

function write(w: ActiveWalk | null) {
  if (w) localStorage.setItem(KEY, JSON.stringify(w))
  else localStorage.removeItem(KEY)
  listeners.forEach((l) => l())
}

// Snapshot is cached by raw string so useSyncExternalStore gets a stable reference between writes.
let cache: { raw: string | null; value: ActiveWalk | null } = { raw: null, value: null }

export function getActiveWalk(): ActiveWalk | null {
  const raw = localStorage.getItem(KEY)
  if (raw === cache.raw) return cache.value
  let value: ActiveWalk | null = null
  try {
    if (raw) {
      const r = schema.safeParse(JSON.parse(raw))
      value = r.success ? r.data : null
    }
  } catch {
    value = null
  }
  cache = { raw, value }
  return value
}

export function startWalk(petId: string): ActiveWalk {
  const w: ActiveWalk = { petId, startedAt: Date.now(), pausedAt: null, pausedTotalMs: 0, stops: 0, moments: [] }
  write(w)
  return w
}

export function pauseWalk() {
  const w = getActiveWalk()
  if (!w || w.pausedAt !== null) return
  write({ ...w, pausedAt: Date.now() })
}

export function resumeWalk() {
  const w = getActiveWalk()
  if (!w || w.pausedAt === null) return
  write({ ...w, pausedAt: null, pausedTotalMs: w.pausedTotalMs + (Date.now() - w.pausedAt) })
}

export function addMoment(kind: MomentKind) {
  const w = getActiveWalk()
  if (!w) return
  write({ ...w, stops: kind === 'photo' ? w.stops : w.stops + 1, moments: [...w.moments, { kind, at: Date.now() }] })
}

/** Returns the walk (with any open pause closed) and clears the store. */
export function endWalk(): ActiveWalk | null {
  const w = getActiveWalk()
  if (!w) return null
  const closed = w.pausedAt === null ? w : { ...w, pausedAt: null, pausedTotalMs: w.pausedTotalMs + (Date.now() - w.pausedAt) }
  write(null)
  return closed
}

/** Active seconds so far, excluding pauses. */
export function elapsedSeconds(w: ActiveWalk, now = Date.now()): number {
  const end = w.pausedAt ?? now
  return Math.max(0, Math.floor((end - w.startedAt - w.pausedTotalMs) / 1000))
}

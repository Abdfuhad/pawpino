import { useEffect, useState } from 'react'
import { elapsedSeconds, type ActiveWalk } from './activeWalkStore'

/** Re-derives elapsed time from Date.now() every second, so a sleeping tab catches up instead of drifting. */
export function useWalkTimer(walk: ActiveWalk): { elapsedS: number; paused: boolean } {
  const paused = walk.pausedAt !== null
  const [elapsedS, setElapsed] = useState(() => elapsedSeconds(walk))
  useEffect(() => {
    setElapsed(elapsedSeconds(walk))
    if (paused) return
    const id = setInterval(() => setElapsed(elapsedSeconds(walk)), 1000)
    return () => clearInterval(id)
  }, [walk, paused])
  return { elapsedS, paused }
}

export function formatClock(s: number): string {
  const m = Math.floor(s / 60)
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

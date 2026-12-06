import { useEffect, useState, useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useActivePet } from '@/features/pets/usePets'
import { Pip } from '@/shared/pip/Pip'
import type { MomentKind } from '@/shared/lib/database.types'
import { addMoment, endWalk, getActiveWalk, pauseWalk, resumeWalk, startWalk, subscribeActiveWalk } from './activeWalkStore'
import { useDistance } from './useDistance'
import { formatClock, useWalkTimer } from './useWalkTimer'
import { saveWalk } from './walksApi'

const MOMENTS: { kind: MomentKind; label: string }[] = [{ kind: 'potty', label: 'Potty stop' }, { kind: 'water', label: 'Water' }, { kind: 'photo', label: 'Photo' }]

export function WalkPage() {
  const navigate = useNavigate()
  const { pet } = useActivePet()
  const walk = useSyncExternalStore(subscribeActiveWalk, getActiveWalk, () => null)
  const [ending, setEnding] = useState(false)

  // Arriving from "Start walk" with no walk in progress starts one; a refresh mid-walk resumes it.
  useEffect(() => {
    if (!walk && pet && !ending) startWalk(pet.id)
  }, [walk, pet, ending])

  if (!pet || !walk) return null
  return <WalkBody walk={walk} petName={pet.name} goalMin={pet.walk_goal_min} onEnd={async (metres) => {
    const finished = getActiveWalk()
    if (!finished) return
    setEnding(true)
    try {
      const saved = await saveWalk(finished, metres)
      endWalk() // only forget the walk once it is safely on the server
      navigate(`/walk/done/${saved.id}`, { replace: true, state: { walk: saved } })
    } catch (e) {
      setEnding(false)
      toast.error(e instanceof Error ? `${e.message}. Your walk is still here, try again.` : 'Could not save the walk')
    }
  }} />
}

function WalkBody({ walk, petName, goalMin, onEnd }: { walk: NonNullable<ReturnType<typeof getActiveWalk>>; petName: string; goalMin: number; onEnd: (metres: number) => void }) {
  const { elapsedS, paused } = useWalkTimer(walk)
  const metres = useDistance(!paused)
  const goalS = goalMin * 60
  const pct = Math.min(100, (elapsedS / goalS) * 100)
  const toGo = Math.max(0, Math.ceil((goalS - elapsedS) / 60))
  const km = metres === null ? null : metres / 1000
  const pace = km && km > 0.05 ? `${Math.round(elapsedS / 60 / km)} min/km` : '—'

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7 pt-5">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-semibold">{petName}'s walk</h1>
        <span className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-xs font-semibold">
          <span className={`size-2 rounded-full ${paused ? 'bg-sand' : 'bg-coral'}`} aria-hidden="true" />{paused ? 'Paused' : 'Live'}
        </span>
      </div>

      <section aria-label="Walk timer" className="flex flex-col items-center gap-1 rounded-[26px] border-[2.5px] border-ink bg-mint p-5 shadow-[0_5px_0_#111]">
        <Pip pose="walk" size={150} />
        <span role="timer" aria-live="off" className="text-[68px] font-semibold leading-none tracking-[-0.02em] tabular-nums">{formatClock(elapsedS)}</span>
        <span className="mb-2 text-sm text-brown">of your {goalMin} min goal</span>
        <div role="progressbar" aria-label="Walk goal" aria-valuemin={0} aria-valuemax={goalMin} aria-valuenow={Math.floor(elapsedS / 60)} className="h-3.5 w-full overflow-hidden rounded-full border-2 border-ink bg-white">
          <div className="h-full bg-ink transition-[width] duration-1000" style={{ width: `${pct}%` }} />
        </div>
        <span className="mt-1 text-[13px] text-brown">{toGo > 0 ? `About ${toGo} min to go` : 'Goal reached!'}</span>
      </section>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Distance" value={km === null ? '—' : `${km.toFixed(1)} km`} />
        <Stat label="Pace" value={pace} />
        <Stat label="Stops" value={String(walk.stops)} />
      </div>

      <section aria-label="Log a moment" className="flex flex-col gap-2">
        <span className="text-base font-semibold">Log a moment</span>
        <div className="grid grid-cols-3 gap-2">
          {MOMENTS.map((m) => (
            <button key={m.kind} type="button" onClick={() => addMoment(m.kind)} className="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[18px] border-[2.5px] border-ink bg-white text-xs font-semibold active:bg-card">
              <MomentIcon kind={m.kind} />{m.label}
            </button>
          ))}
        </div>
      </section>

      <div className="flex-1" />
      <div className="flex gap-2">
        <button type="button" onClick={() => (paused ? resumeWalk() : pauseWalk())} className="h-14 flex-1 rounded-[28px] border-[2.5px] border-ink bg-white text-[17px] font-semibold">
          {paused ? 'Resume' : 'Pause'}
        </button>
        <button type="button" onClick={() => onEnd(metres ?? 0)} className="h-14 flex-1 rounded-[28px] border-[2.5px] border-ink bg-ink text-[17px] font-semibold text-white shadow-[0_4px_0_#FFC531] active:translate-y-0.5 active:shadow-none">
          End walk
        </button>
      </div>
    </div>
  )
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-2xl border-[2.5px] border-ink bg-white px-2 py-2.5 text-center">
      <span className="text-xs text-brown">{label}</span>
      <span aria-label={label} className="text-lg font-semibold">{value}</span>
    </div>
  )
}

function MomentIcon({ kind }: { kind: MomentKind }) {
  const s = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: '#111', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
  if (kind === 'potty') return <svg {...s}><path d="M5 16c0 3 3 4 7 4s7-1 7-4-3-6-7-6-7 3-7 6zM9 10l-2-5M15 10l2-5" /></svg>
  if (kind === 'water') return <svg {...s}><path d="M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z" /></svg>
  return <svg {...s}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
}

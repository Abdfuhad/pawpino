import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { useActivePet } from '@/features/pets/usePets'
import { useStreak } from '@/features/streak/useStreak'
import { WeekDots } from '@/features/streak/WeekDots'
import { nextTask } from '@/features/today/greeting'
import { ChevronRight, TaskIcon } from '@/features/today/icons'
import { useTodayTasks } from '@/features/today/useTodayTasks'
import { BigButton } from '@/shared/components/BigButton'
import { formatTime } from '@/shared/lib/dates'
import { Pip } from '@/shared/pip/Pip'
import CountUp from '@/shared/ui/react-bits/CountUp'
import { fetchWalk, updateWalkNote, type Walk } from './walksApi'

export function WalkDonePage() {
  const { walkId = '' } = useParams()
  const navigate = useNavigate()
  const { state } = useLocation() as { state?: { walk?: Walk } }
  const { pet } = useActivePet()
  const [walk, setWalk] = useState<Walk | null>(state?.walk ?? null)
  const streak = useStreak(pet?.id)
  const { data: tasks = [] } = useTodayTasks(pet?.id)
  const [noting, setNoting] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!walk) fetchWalk(walkId).then(setWalk).catch((e: Error) => toast.error(e.message))
  }, [walk, walkId])

  if (!pet || !walk) return null
  const minutes = Math.round((walk.duration_s ?? 0) / 60)
  const km = walk.distance_m / 1000
  const up = nextTask(tasks)

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7 pt-4">
      <div className="flex justify-end">
        <button type="button" aria-label="Close" onClick={() => navigate('/today')} className="flex size-11 items-center justify-center rounded-full border-2 border-ink bg-white text-xl leading-none">×</button>
      </div>
      <div className="flex flex-col items-center gap-2 text-center">
        <Pip pose="done" size={170} />
        <h1 className="text-[30px] font-semibold leading-tight">Great walk, {pet.name}!</h1>
        <p className="text-[15px] text-brown">{minutes} minutes, {km.toFixed(1)} km. Tail wagging all the way.</p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Tile label="Time"><CountUp to={minutes} duration={1} suffix=" min" /></Tile>
        <Tile label="Distance"><CountUp to={km} decimals={1} duration={1} suffix=" km" /></Tile>
        <Tile label="Stops"><CountUp to={walk.stops} duration={0.8} /></Tile>
      </div>
      <section aria-label="Streak" className="flex flex-col gap-2 rounded-[22px] border-[2.5px] border-ink bg-white px-3.5 py-3">
        <div className="flex items-baseline justify-between">
          <span className="text-base font-semibold">{streak.current} day streak</span>
          <span className="rounded-xl border-2 border-ink bg-yellow px-2 text-xs font-semibold">+1 today</span>
        </div>
        <WeekDots week={streak.week} />
      </section>
      {up && (
        <button type="button" onClick={() => navigate('/today')} className="flex min-h-15 items-center gap-3 rounded-[18px] border-[2.5px] border-ink bg-white px-3 py-2 text-left">
          <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-card" aria-hidden="true"><TaskIcon kind={up.kind} title={up.title} /></span>
          <div className="flex flex-1 flex-col"><span className="text-[13px] text-brown">Up next</span><span className="text-base font-semibold">{up.title}, {formatTime(up.scheduled_time)}</span></div>
          <ChevronRight />
        </button>
      )}
      <div className="flex-1" />
      {noting ? (
        <div className="flex flex-col gap-2">
          <label htmlFor="walk-note" className="text-sm font-semibold">Note</label>
          <textarea id="walk-note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="rounded-2xl border-[2.5px] border-ink bg-white px-3.5 py-2.5 font-display text-base focus:outline-none focus:ring-4 focus:ring-yellow/60" />
          <BigButton variant="secondary" onClick={() => updateWalkNote(walk.id, note).then(() => { toast('Note saved'); setNoting(false) }).catch((e: Error) => toast.error(e.message))}>Save note</BigButton>
        </div>
      ) : null}
      <BigButton onClick={() => navigate('/today')}>Back to Today</BigButton>
      {!noting && <button type="button" onClick={() => setNoting(true)} className="min-h-12 text-base font-medium underline">Add a note or photo</button>}
    </div>
  )
}

function Tile({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-2xl border-[2.5px] border-ink bg-[#FFF4CC] px-2 py-2.5 text-center">
      <span className="text-xs text-brown">{label}</span>
      <span className="text-lg font-semibold tabular-nums">{children}</span>
    </div>
  )
}

import { useNavigate } from 'react-router'
import { formatTime } from '@/shared/lib/dates'
import { Pip } from '@/shared/pip/Pip'
import { WalkIcon } from './icons'
import type { TodayTask } from './tasksApi'

type Props = { task: TodayTask; petName: string; walkGoalMin: number; greeting: string; onMeal: () => void; onLater: () => void }

/** The big yellow "up next" card: Start walk, or the meal reminder. */
export function NextActionCard({ task, petName, walkGoalMin, greeting, onMeal, onLater }: Props) {
  const navigate = useNavigate()
  const isWalk = task.kind === 'walk'
  const detail = isWalk ? `${formatTime(task.scheduled_time)}, ${walkGoalMin} min with ${petName}` : `${formatTime(task.scheduled_time)} for ${petName}`
  return (
    <section aria-label="Up next" className="flex flex-col gap-3 rounded-[26px] border-[2.5px] border-ink bg-yellow p-4 shadow-[0_5px_0_#111]">
      <div className="flex items-center gap-1">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#2B4A3A]">{greeting}, up next</span>
          <h1 className="text-[28px] font-semibold leading-[1.1]">{task.title}</h1>
          <span className="text-sm text-brown">{detail}</span>
        </div>
        <Pip pose={isWalk ? 'walk' : 'yum'} size={84} />
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => (isWalk ? navigate('/walk') : onMeal())}
          className="flex h-13 flex-1 items-center justify-center gap-2 rounded-[26px] border-[2.5px] border-ink bg-ink text-[17px] font-semibold text-white shadow-[0_4px_0_#FFC531] active:translate-y-0.5 active:shadow-none"
        >
          {isWalk ? <><WalkIcon stroke="#fff" /> Start walk</> : <><BowlIconWhite /> Done, {petName}'s fed!</>}
        </button>
        <button type="button" onClick={onLater} className="h-13 w-24 rounded-[26px] border-[2.5px] border-ink bg-white text-base font-semibold">Later</button>
      </div>
    </section>
  )
}

function BowlIconWhite() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h16a8 8 0 01-16 0z" /><path d="M8 8a4 4 0 018 0" /></svg>
}

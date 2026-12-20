import { useNavigate } from 'react-router'
import { formatTime } from '@/shared/lib/dates'
import { motion } from 'motion/react'
import { TaskIcon } from './icons'
import { TaskScene } from './TaskScene'
import type { TodayTask } from './tasksApi'

type Props = { task: TodayTask; petName: string; walkGoalMin: number; greeting: string; onMeal: () => void; onDone: () => void; onLater: () => void }

/** The big yellow "up next" card: Start walk, or the meal reminder. */
export function NextActionCard({ task, petName, walkGoalMin, greeting, onMeal, onDone, onLater }: Props) {
  const navigate = useNavigate()
  const isWalk = task.kind === 'walk'
  const isMeal = task.kind === 'meal'
  const detail = isWalk ? `${formatTime(task.scheduled_time)} · ${walkGoalMin} min with ${petName}` : `${formatTime(task.scheduled_time)} · for ${petName}`
  return (
    <motion.section
      aria-label="Up next"
      // the card is keyed by task, so finishing one slides the next in
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className="flex flex-col gap-3 rounded-[26px] border-[2.5px] border-ink bg-yellow p-4 shadow-[0_5px_0_#111]">
      <div className="flex items-center gap-1">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#2B4A3A]">{greeting}! Up next</span>
          <h1 className="text-[28px] font-semibold leading-[1.1]">{task.title}</h1>
          <span className="text-sm text-brown">{detail}</span>
        </div>
        <TaskScene task={task} size={104} />
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => (isWalk ? navigate('/walk') : isMeal ? onMeal() : onDone())}
          className="flex h-13 flex-1 items-center justify-center gap-2 rounded-[26px] border-[2.5px] border-ink bg-ink text-[17px] font-semibold text-white shadow-[0_4px_0_#FFC531] active:translate-y-0.5 active:shadow-none"
        >
          <TaskIcon kind={task.kind} title={task.title} size={26} color="#fff" /> {isWalk ? 'Start walk' : isMeal ? 'Fed!' : 'Done'}
        </button>
        <button type="button" onClick={onLater} className="h-13 w-24 rounded-[26px] border-[2.5px] border-ink bg-white text-base font-semibold">Later</button>
      </div>
    </motion.section>
  )
}

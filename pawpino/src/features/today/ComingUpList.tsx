import { AnimatePresence, motion } from 'motion/react'
import { useNavigate } from 'react-router'
import { formatTime } from '@/shared/lib/dates'
import { cn } from '@/shared/lib/utils'
import { ChevronRight, SyringeIcon, TaskIcon } from './icons'
import type { TodayTask } from './tasksApi'

type Props = { title: string; meta?: string; tasks: TodayTask[]; onToggle: (task: TodayTask) => void; onRemove?: (task: TodayTask) => void; showVaccineNudge?: boolean }

export function ComingUpList({ title, meta, tasks, onToggle, onRemove, showVaccineNudge = false }: Props) {
  const navigate = useNavigate()
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="text-base font-semibold">{title}</span>
        {meta && <span className="text-[13px] text-brown">{meta}</span>}
      </div>
      <AnimatePresence initial={false}>
        {tasks.map((t) => {
          const done = t.log?.status === 'done'
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className={cn('flex min-h-15 items-center gap-3 rounded-[18px] border-[2.5px] border-ink px-3 py-2', done ? 'bg-mint' : 'bg-white', t.log?.status === 'skipped' && 'opacity-60')}
            >
              <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-card" aria-hidden="true"><TaskIcon kind={t.kind} title={t.title} /></span>
              <div className="flex flex-1 flex-col">
                <span className={cn('text-base font-semibold', done && 'line-through')}>{t.title}</span>
                <span className="text-[13px] text-brown">{t.log?.status === 'skipped' ? 'Skipped' : formatTime(t.scheduled_time)}</span>
              </div>
              {onRemove && (
                <button type="button" aria-label={`Remove ${t.title}`} onClick={() => onRemove(t)} className="flex size-9 items-center justify-center text-lg text-brown">
                  <span aria-hidden="true">×</span>
                </button>
              )}
              <button
                type="button"
                aria-label={done ? `Undo ${t.title}` : `Mark ${t.title} done`}
                aria-pressed={done}
                onClick={() => onToggle(t)}
                className="flex size-11 items-center justify-center"
              >
                <motion.span
                  animate={{ scale: done ? [1, 1.25, 1] : 1 }}
                  transition={{ duration: 0.2 }}
                  className={cn('flex size-7 items-center justify-center rounded-full border-[2.5px] border-ink', done && 'bg-ink')}
                >
                  {done && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFC531" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>}
                </motion.span>
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
      {showVaccineNudge && (
        <button
          type="button"
          onClick={() => navigate('/health/vaccines')}
          className="flex min-h-15 items-center gap-3 rounded-[18px] border-[2.5px] border-ink bg-peach px-3 py-2 text-left"
        >
          <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-white" aria-hidden="true"><SyringeIcon /></span>
          <div className="flex flex-1 flex-col">
            <span className="text-base font-semibold">Add vaccination dates</span>
            <span className="text-[13px] text-brown">First week task</span>
          </div>
          <ChevronRight />
        </button>
      )}
    </section>
  )
}

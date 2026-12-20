import { motion } from 'motion/react'
import { useActivePet } from '@/features/pets/usePets'
import { PageHeader } from '@/shared/layout/PageHeader'
import { fromLocalDate } from '@/shared/lib/dates'
import { cn } from '@/shared/lib/utils'
import { Pip } from '@/shared/pip/Pip'
import { useStreak } from './useStreak'

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export function StreakPage() {
  const { pet } = useActivePet()
  const streak = useStreak(pet?.id)
  const name = pet?.name ?? 'your pet'
  const todayDate = fromLocalDate(streak.today)
  const monthName = todayDate.toLocaleDateString('en-GB', { month: 'long' })
  const daysInMonth = new Date(todayDate.getFullYear(), todayDate.getMonth() + 1, 0).getDate()
  const ym = streak.today.slice(0, 7)

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7">
      <PageHeader title="Streak" back="/today" />
      <div className="flex flex-col gap-1">
        <h1 className="text-[30px] font-semibold leading-tight">{streak.current} {streak.current === 1 ? 'day' : 'days'} in a row!</h1>
        <p className="text-[15px] text-brown">Your best is {streak.best}. Keep walking with {name}.</p>
      </div>
      <div className="rounded-[22px] border-[2.5px] border-ink bg-white p-3.5">
        <div className="grid grid-cols-7 gap-1.5">
          {(streak.week.length === 7 ? streak.week : LETTERS.map(() => ({ done: false, isToday: false, date: '' }))).map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <span className="text-xs text-brown">{LETTERS[i]}</span>
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className={cn('flex size-9 items-center justify-center rounded-full border-2', d.done ? 'border-ink bg-yellow' : d.isToday ? 'border-dashed border-ink bg-white' : 'border-sand bg-white')}
              >
                {d.done && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>}
              </motion.span>
            </div>
          ))}
        </div>
      </div>
      <span className="text-base font-semibold">{monthName}</span>
      <div role="grid" aria-label={`${monthName} overview`} className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1
          const iso = `${ym}-${String(day).padStart(2, '0')}`
          const done = streak.month.has(iso)
          return (
            <motion.span
              key={iso}
              role="gridcell"
              aria-label={`${day} ${monthName}${done ? ', all done' : ''}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.012 }}
              className={cn('flex h-9.5 items-center justify-center rounded-xl border-2 text-[13px] font-semibold', done ? 'border-ink bg-yellow' : iso === streak.today ? 'border-dashed border-ink bg-white' : 'border-sand bg-white text-brown')}
            >
              {day}
            </motion.span>
          )
        })}
      </div>
      <div className="flex items-center gap-3 rounded-[20px] border-[2.5px] border-ink bg-paleyellow px-3.5 py-3">
        <Pip pose="done" size={44} />
        <span className="text-sm">Yellow days mean every task was done. Keep the chain going!</span>
      </div>
    </div>
  )
}

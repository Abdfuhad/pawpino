import { motion } from 'motion/react'
import { cn } from '@/shared/lib/utils'
import type { WeekDay } from './useStreak'

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

/** Seven pills, Monday first; yellow when every task that day was done, outlined for today. */
export function WeekDots({ week }: { week: WeekDay[] }) {
  const days = week.length === 7 ? week : LETTERS.map(() => ({ date: '', done: false, isToday: false }))
  const doneNames = days.filter((d) => d.done).map((_, i) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i])
  return (
    <div role="img" aria-label={doneNames.length ? `Done on ${doneNames.join(', ')}.` : 'No complete days yet this week.'} className="grid grid-cols-7 gap-1.5">
      {days.map((d, i) => (
        <motion.span
          key={i}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: i * 0.04 }}
          className={cn(
            'flex h-8.5 items-center justify-center rounded-full border-2 text-[13px] font-semibold',
            d.done ? 'border-ink bg-yellow text-ink shadow-[0_3px_0_#111]' : 'border-sand bg-[#F4EEDD] text-[#6B6250]',
            d.isToday && !d.done && 'border-ink bg-yellow text-ink shadow-[0_3px_0_#111]',
          )}
        >
          {LETTERS[i]}
        </motion.span>
      ))}
    </div>
  )
}

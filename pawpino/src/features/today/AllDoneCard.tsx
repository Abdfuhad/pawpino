import { motion } from 'motion/react'
import { Pip } from '@/shared/pip/Pip'

/** Takes the yellow "up next" card's place once every task is handled, in green. */
export function AllDoneCard({ petName, done, total }: { petName: string; done: number; total: number }) {
  return (
    <motion.section
      aria-label="All done"
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className="flex items-center gap-1 rounded-[26px] border-[2.5px] border-ink bg-green p-4 shadow-[0_5px_0_#111]"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#1F4A33]">{done} of {total} done</span>
        <h1 className="text-[28px] font-semibold leading-[1.1]">All done for today!</h1>
        <span className="text-sm text-[#1F4A33]">{petName} had a great day.</span>
      </div>
      <Pip pose="done" size={96} />
    </motion.section>
  )
}

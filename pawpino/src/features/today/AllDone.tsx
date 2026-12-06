import { formatTime } from '@/shared/lib/dates'
import { Pip } from '@/shared/pip/Pip'
import { TaskIcon } from './icons'
import type { TodayTask } from './tasksApi'

export function AllDone({ tasks, petName }: { tasks: TodayTask[]; petName: string }) {
  const done = tasks.filter((t) => t.log?.status === 'done').length
  return (
    <>
      <div className="flex items-center gap-2">
        <div className="flex flex-1 flex-col gap-1">
          <h1 className="text-[28px] font-semibold leading-tight">All done for today!</h1>
          <p className="text-[15px] text-brown">{petName} had a great day.</p>
        </div>
        <Pip pose="done" size={110} />
      </div>
      <div className="flex flex-col gap-2 rounded-[22px] border-[2.5px] border-ink bg-white px-3.5 py-3">
        <div className="flex items-baseline justify-between">
          <span className="text-base font-semibold">{done} of {tasks.length} done</span>
          <span className="text-[13px] text-brown">Great job!</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full border-2 border-ink bg-card"><div className="h-full bg-green" style={{ width: `${(done / Math.max(tasks.length, 1)) * 100}%` }} /></div>
      </div>
      <section aria-label="Today" className="flex flex-col gap-2">
        <span className="text-base font-semibold">Today</span>
        {tasks.map((t) => (
          <div key={t.id} className="flex min-h-15 items-center gap-3 rounded-[18px] border-[2.5px] border-ink bg-mint px-3 py-2">
            <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-white" aria-hidden="true"><TaskIcon kind={t.kind} /></span>
            <div className="flex flex-1 flex-col">
              <span className="text-base font-semibold">{t.title}</span>
              <span className="text-[13px] text-brown">{formatTime(t.scheduled_time)}</span>
            </div>
            <span className="rounded-xl border-2 border-ink bg-white px-2.5 py-0.5 text-xs font-semibold">{t.log?.status === 'skipped' ? 'Skipped' : 'Done'}</span>
          </div>
        ))}
      </section>
      <div className="flex items-center gap-3 rounded-[22px] border-[2.5px] border-ink bg-lilac px-3.5 py-3">
        <Pip pose="resting" size={64} />
        <div className="flex flex-col">
          <span className="text-base font-semibold">Quiet time</span>
          <span className="text-[13px] text-brown">Pip is having a nap. See you tomorrow!</span>
        </div>
      </div>
    </>
  )
}

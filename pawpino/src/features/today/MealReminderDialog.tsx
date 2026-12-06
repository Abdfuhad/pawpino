import { formatTime } from '@/shared/lib/dates'
import { Pip } from '@/shared/pip/Pip'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog'
import type { TodayTask } from './tasksApi'

type Props = { task: TodayTask | null; petName: string; onDone: () => void; onSnooze: () => void; onSkip: () => void; onClose: () => void }

export function MealReminderDialog({ task, petName, onDone, onSnooze, onSkip, onClose }: Props) {
  return (
    <Dialog open={!!task} onOpenChange={(o) => !o && onClose()}>
      <DialogContent showCloseButton={false} className="w-[342px] gap-4 rounded-[28px] border-[2.5px] border-ink bg-cream p-5 font-display text-ink shadow-[0_6px_0_#111]">
        {task && (
          <>
            <div className="flex justify-center"><Pip pose="yum" size={150} /></div>
            <div className="flex flex-col gap-1 text-center">
              <DialogTitle className="text-[26px] font-semibold leading-tight">{task.title} time for {petName}!</DialogTitle>
              <DialogDescription className="text-[15px] text-brown">{formatTime(task.scheduled_time)}. Pip says it's yum o'clock.</DialogDescription>
            </div>
            <div className="flex flex-col gap-2">
              <button type="button" onClick={onDone} className="flex h-14 items-center justify-center gap-2 rounded-[28px] border-[2.5px] border-ink bg-ink text-[17px] font-semibold text-white shadow-[0_4px_0_#FFC531]">
                Done, {petName}'s fed!
              </button>
              <button type="button" onClick={onSnooze} className="h-12 rounded-3xl border-[2.5px] border-ink bg-white text-base font-semibold">Remind me in 15 min</button>
              <button type="button" onClick={onSkip} className="min-h-11 text-[15px] font-medium underline">Skip this meal</button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

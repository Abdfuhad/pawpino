import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog'
import type { TodayTask } from './tasksApi'

type Props = { task: TodayTask | null; pending?: boolean; onConfirm: () => void; onClose: () => void }

export function RemoveTaskDialog({ task, pending, onConfirm, onClose }: Props) {
  return (
    <Dialog open={!!task} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="w-[342px] gap-3 rounded-[28px] border-[2.5px] border-ink bg-cream p-5 font-display text-ink">
        <DialogTitle className="text-[22px] font-semibold">Remove "{task?.title}"?</DialogTitle>
        <DialogDescription className="text-[15px] text-brown">It's removed from every day, along with its history. You can add it back any time.</DialogDescription>
        <button type="button" disabled={pending} onClick={onConfirm} className="h-12 rounded-3xl border-[2.5px] border-ink bg-coral text-base font-semibold text-white">Remove task</button>
        <button type="button" onClick={onClose} className="min-h-11 text-[15px] font-medium underline">Keep it</button>
      </DialogContent>
    </Dialog>
  )
}

import { Pip } from '@/shared/pip/Pip'
import { Button } from '@/shared/ui/button'

type Variant = 'no-tasks' | 'offline' | 'no-pets' | 'error'

const COPY: Record<Variant, { title: string; body: (name: string) => string; action: string; bg: string }> = {
  'no-tasks': { title: 'No tasks today', body: (n) => `${n}'s day is free. Add a walk or a meal.`, action: 'Add a task', bg: 'bg-lilac' },
  offline: { title: "You're offline", body: () => "We'll save what you do and sync later.", action: 'Try again', bg: 'bg-sky' },
  error: { title: "Couldn't load tasks", body: (n) => n, action: 'Try again', bg: 'bg-peach' },
  'no-pets': { title: 'No pets yet', body: () => 'Add your first pet to get started.', action: 'Add a pet', bg: 'bg-peach' },
}

export function EmptyState({ variant, petName = 'Your pet', onAction }: { variant: Variant; petName?: string; onAction?: () => void }) {
  const c = COPY[variant]
  return (
    <div className="rounded-[22px] border-[2.5px] border-ink bg-white p-3">
      <div className="flex flex-col items-center gap-1.5 text-center">
        <span className={`flex size-20 items-center justify-center overflow-hidden rounded-full ${c.bg}`}>
          <Pip pose={variant === 'offline' ? 'ding' : 'hello'} size={72} />
        </span>
        <span className="mt-1 text-[19px] font-semibold">{c.title}</span>
        <span className="text-sm leading-snug text-brown">{c.body(petName)}</span>
        {onAction && (
          <Button onClick={onAction} className="mt-1.5 min-h-12 rounded-3xl border-[2.5px] border-ink bg-ink px-5 text-[15px] font-semibold text-white shadow-[0_3px_0_#FFC531] hover:bg-ink">
            {c.action}
          </Button>
        )}
      </div>
    </div>
  )
}

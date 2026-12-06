import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

type Props = {
  mode: 'radio' | 'checkbox'
  label: string
  hint?: string
  icon?: ReactNode
  selected: boolean
  onSelect: () => void
  className?: string
}

export function ChoiceChip({ mode, label, hint, icon, selected, onSelect, className }: Props) {
  return (
    <button
      type="button"
      role={mode}
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'flex min-h-11 w-full items-center gap-3 rounded-card border-[2.5px] border-ink px-4 py-3 text-left font-display transition-colors',
        selected ? 'bg-yellow shadow-[0_3px_0_#111]' : 'bg-white hover:bg-card',
        className,
      )}
    >
      {icon && <span className="flex size-9 flex-none items-center justify-center rounded-full bg-card" aria-hidden="true">{icon}</span>}
      <span className="flex flex-col">
        <span className="text-[15px] font-semibold leading-tight">{label}</span>
        {hint && <span className="text-[13px] text-brown/80">{hint}</span>}
      </span>
    </button>
  )
}

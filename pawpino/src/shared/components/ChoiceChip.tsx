import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

type Props = {
  mode: 'radio' | 'checkbox'
  label: string
  hint?: string
  icon?: ReactNode
  selected: boolean
  onSelect: () => void
  /** pill: compact centred label (kind, sex, moods). card: label + hint with an indicator on the right (age, goals, symptoms). */
  variant?: 'pill' | 'card'
  className?: string
}

export function ChoiceChip({ mode, label, hint, icon, selected, onSelect, variant = 'pill', className }: Props) {
  const base = 'font-display text-ink border-[2.5px] border-ink transition active:translate-y-0.5 disabled:opacity-40'
  if (variant === 'pill') {
    return (
      <button
        type="button"
        role={mode}
        aria-checked={selected}
        onClick={onSelect}
        className={cn(
          base,
          'flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-3xl px-3 text-[15px] font-semibold',
          selected ? 'bg-yellow shadow-[0_3px_0_#111] active:shadow-none' : 'bg-white',
          className,
        )}
      >
        {icon}
        {label}
      </button>
    )
  }
  return (
    <button
      type="button"
      role={mode}
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        base,
        'flex min-h-15 w-full items-center gap-3 rounded-[20px] px-4 py-1.5 text-left',
        selected ? 'bg-yellow shadow-[0_4px_0_#111] active:shadow-none' : 'bg-white',
        className,
      )}
    >
      {icon && <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-card" aria-hidden="true">{icon}</span>}
      <span className="flex flex-1 flex-col">
        <span className="text-[17px] font-semibold leading-tight">{label}</span>
        {hint && <span className="text-[13px] text-brown">{hint}</span>}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'flex size-7 flex-none items-center justify-center border-[2.5px] border-ink',
          mode === 'radio' ? 'rounded-full' : 'rounded-lg',
          selected && 'bg-ink',
        )}
      >
        {selected && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFC531" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12l5 5L20 7" />
          </svg>
        )}
      </span>
    </button>
  )
}

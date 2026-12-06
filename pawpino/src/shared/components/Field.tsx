import type { InputHTMLAttributes, ReactNode } from 'react'
import { useId } from 'react'
import { cn } from '@/shared/lib/utils'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: string
  right?: ReactNode
  error?: string
}

/** Labelled text input in the artboards' style: 52px tall, 16px radius, 2.5px ink border. */
export function Field({ label, hint, right, error, className, id, ...input }: Props) {
  const auto = useId()
  const inputId = id ?? auto
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between">
        <label htmlFor={inputId} className="text-sm font-semibold">
          {label}
          {hint && <span className="ml-1 font-normal text-brown/70">{hint}</span>}
        </label>
        {right}
      </div>
      <input
        id={inputId}
        {...input}
        aria-invalid={error ? true : undefined}
        className={cn(
          'h-13 w-full rounded-2xl border-[2.5px] border-ink bg-white px-3.5 font-display text-base text-ink placeholder:text-brown/50 focus:outline-none focus:ring-4 focus:ring-yellow/60',
          error && 'border-coral',
          className,
        )}
      />
      {error && <p className="text-[13px] text-coral">{error}</p>}
    </div>
  )
}

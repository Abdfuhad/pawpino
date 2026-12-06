import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'yellow' | 'ghost'
  icon?: ReactNode
}

/** The artboards' pill buttons: ink with a yellow drop shadow, or white with an ink border. */
export function BigButton({ variant = 'primary', icon, className, children, ...rest }: Props) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        'flex h-14 w-full items-center justify-center gap-2.5 rounded-[28px] border-[2.5px] border-ink font-display text-[17px] font-semibold transition active:translate-y-0.5 disabled:opacity-40 disabled:active:translate-y-0',
        variant === 'primary' && 'bg-ink text-white shadow-[0_4px_0_#FFC531] active:shadow-none',
        variant === 'yellow' && 'bg-yellow text-ink shadow-[0_4px_0_#111] active:shadow-none',
        variant === 'secondary' && 'h-13 bg-white text-ink',
        variant === 'ghost' && 'h-11 border-transparent bg-transparent text-[15px] font-medium',
        className,
      )}
    >
      {icon}
      {children}
    </button>
  )
}

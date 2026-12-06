import type { PropsWithChildren } from 'react'
import { useNavigate } from 'react-router'
import { BackArrow } from '@/shared/layout/PageHeader'
import { cn } from '@/shared/lib/utils'

/** Back pill + 3-segment progress + "N of 3", then the step body. Screens 03–05. */
export type Go = string | (() => void)

export function useGo() {
  const navigate = useNavigate()
  return (to: Go) => (typeof to === 'string' ? navigate(to) : to())
}

export function SetupShell({ step, back, children }: PropsWithChildren<{ step: 1 | 2 | 3; back: Go }>) {
  const go = useGo()
  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7 pt-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Back"
          onClick={() => go(back)}
          className="flex size-11 flex-none items-center justify-center rounded-full border-2 border-ink bg-white"
        >
          <BackArrow />
        </button>
        <div className="flex flex-1 gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((i) => (
            <span key={i} className={cn('h-2 flex-1 rounded-full', i <= step ? 'bg-ink' : 'bg-sand')} />
          ))}
        </div>
        <span className="text-[13px] font-medium text-brown">{step} of 3</span>
      </div>
      {children}
    </div>
  )
}

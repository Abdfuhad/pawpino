import type { PropsWithChildren } from 'react'
import { PhoneShell } from '@/shared/layout/PhoneShell'
import { BackArrow } from '@/shared/layout/PageHeader'
import { useNavigate } from 'react-router'

/** Back pill + small title, then the page. Matches screens 06, 08, 09. */
export function AuthShell({ title, back = -1, children }: PropsWithChildren<{ title: string; back?: string | number }>) {
  const navigate = useNavigate()
  return (
    <PhoneShell>
      <div className="flex flex-1 flex-col gap-3.5 px-6 pb-5 pt-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Back"
            onClick={() => (typeof back === 'string' ? navigate(back) : navigate(back))}
            className="flex size-11 flex-none items-center justify-center rounded-full border-2 border-ink bg-white"
          >
            <BackArrow />
          </button>
          <span className="text-base font-semibold">{title}</span>
        </div>
        {children}
      </div>
    </PhoneShell>
  )
}

export function OrDivider({ children }: PropsWithChildren) {
  return (
    <div className="flex items-center gap-2.5 text-[13px] text-brown">
      <span className="h-0.5 flex-1 bg-sand" />
      {children}
      <span className="h-0.5 flex-1 bg-sand" />
    </div>
  )
}

export function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.8-5.4 3.8-3.3 0-5.9-2.7-5.9-6s2.6-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12S6.6 21.7 12 21.7c5.6 0 9.3-3.9 9.3-9.5 0-.6-.1-1.1-.2-1.6H12z" />
    </svg>
  )
}

export function AppleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#111" aria-hidden="true">
      <path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.8 0-1.9-.9-3.1-.8-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.1.8 1.3 0 2.1-1.2 2.9-2.4.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.7-1-2.7-4.1zM14.2 5.7c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3z" />
    </svg>
  )
}

import type { PropsWithChildren } from 'react'

export function PhoneShell({ children }: PropsWithChildren) {
  return (
    <div
      data-testid="phone-shell"
      className="mx-auto flex min-h-dvh max-w-[390px] flex-col bg-cream font-display text-ink"
    >
      {children}
    </div>
  )
}

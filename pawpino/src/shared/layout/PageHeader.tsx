import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'

export function BackArrow() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

export function PageHeader({ title, back, right }: { title: string; back?: boolean | string; right?: ReactNode }) {
  const navigate = useNavigate()
  return (
    <header className="flex min-h-11 items-center gap-2 px-6 pt-5">
      {back && (
        <button
          type="button"
          aria-label="Back"
          onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}
          className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-card"
        >
          <BackArrow />
        </button>
      )}
      <h1 className="flex-1 text-[22px] font-semibold leading-tight">{title}</h1>
      {right}
    </header>
  )
}

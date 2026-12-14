import { useNavigate } from 'react-router'
import type { VetVisitRow } from '@/shared/lib/database.types'
import { ChevronRight } from './icons'

const fmt = (iso: string) => new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })

/** The soonest vet visit that hasn't happened yet, or undefined. */
export const nextVisit = (visits: VetVisitRow[], now = new Date().toISOString()) =>
  visits.filter((v) => v.at >= now).sort((a, b) => a.at.localeCompare(b.at))[0]

export function UpcomingVisitCard({ visit }: { visit: VetVisitRow }) {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate('/health/visits')} className="flex min-h-15 items-center gap-3 rounded-[18px] border-[2.5px] border-ink bg-sky px-3 py-2 text-left">
      <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-white text-lg" aria-hidden="true">🩺</span>
      <div className="flex flex-1 flex-col">
        <span className="text-base font-semibold">Vet visit: {visit.title}</span>
        <span className="text-[13px] text-brown">{fmt(visit.at)}{visit.clinic ? ` · ${visit.clinic}` : ''}</span>
      </div>
      <ChevronRight />
    </button>
  )
}

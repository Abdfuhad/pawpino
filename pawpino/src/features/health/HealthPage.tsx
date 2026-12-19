import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useMoodSummary } from '@/features/mood/useMoodSummary'
import { useActivePet } from '@/features/pets/usePets'
import { ChevronRight, SyringeIcon } from '@/features/today/icons'
import { TabHeader } from '@/shared/layout/TabHeader'
import { daysBetween, formatDate, toLocalDate } from '@/shared/lib/dates'
import { cn } from '@/shared/lib/utils'
import { Pip } from '@/shared/pip/Pip'
import { AddWeightDialog } from './AddWeightDialog'
import { useDocuments, useVaccines, useVisits, useWeights } from './useHealth'
import { WeightCheck } from './WeightCheck'
import { STATE_LABEL, vaccineStatus, type VaccineState } from './vaccines'

const PILL: Record<VaccineState, string> = { unknown: 'bg-white border-dashed', due_soon: 'bg-peach', overdue: 'bg-[#FFD6D0]', up_to_date: 'bg-mint' }

export function HealthPage() {
  const navigate = useNavigate()
  const { pet } = useActivePet()
  const { data: weights = [] } = useWeights(pet?.id)
  const { summary } = useMoodSummary(pet?.id)
  const { data: vaccines = [] } = useVaccines(pet?.id)
  const { data: visits = [] } = useVisits(pet?.id)
  const { data: documents = [] } = useDocuments(pet?.id)
  const [weightOpen, setWeightOpen] = useState(false)
  if (!pet) return null
  const today = toLocalDate()
  const latest = weights[0]
  const monthAgo = latest ? weights.find((w) => daysBetween(w.measured_on, latest.measured_on) >= 30) : undefined
  const delta = latest && monthAgo ? Number(latest.kg) - Number(monthAgo.kg) : null
  const nextVisit = [...visits].filter((v) => v.at >= new Date().toISOString()).sort((a, b) => a.at.localeCompare(b.at))[0]
  const missing = vaccines.some((v) => !v.last_dose)

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-6 pt-4">
      <TabHeader pet={pet} />
      <h1 className="text-[26px] font-semibold leading-tight">{pet.name}'s health</h1>
      <div className="grid grid-cols-2 gap-3">
        <section aria-label="Weight" className="relative flex flex-col gap-0.5 overflow-hidden rounded-[22px] border-[2.5px] border-ink bg-white p-3.5">
          <span className="text-[13px] text-brown">Weight</span>
          <span className="text-[26px] font-semibold leading-tight">{latest ? `${Number(latest.kg).toFixed(1)} kg` : '—'}</span>
          <span className="text-xs text-brown">{delta === null ? 'Add a weight' : `${delta >= 0 ? '+' : ''}${delta.toFixed(1)} kg this month`}</span>
          <svg className="absolute -bottom-1 -right-1 opacity-60" width="70" height="36" viewBox="0 0 70 36" fill="none" stroke="#7ED3A4" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M2 30q15-6 25-4t15-10 26-10" /></svg>
        </section>
        <section aria-label="Mood this week" className="flex flex-col gap-0.5 rounded-[22px] border-[2.5px] border-ink bg-lilac p-3.5">
          <span className="text-[13px] text-brown">Mood</span>
          <span className="text-lg font-semibold leading-tight">{summary.label}</span>
          <span className="text-xs text-brown">{summary.detail}</span>
        </section>
      </div>

      <WeightCheck pet={pet} latestKg={latest ? Number(latest.kg) : undefined} monthAgoKg={monthAgo ? Number(monthAgo.kg) : undefined} onAdd={() => setWeightOpen(true)} />
      {weightOpen && <AddWeightDialog pet={pet} onClose={() => setWeightOpen(false)} />}

      <section aria-label="Documents" className="flex items-center gap-3 rounded-[22px] border-[2.5px] border-ink bg-white p-3.5">
        <span className="flex size-11 flex-none items-center justify-center rounded-[14px] bg-peach text-xl" aria-hidden="true">📄</span>
        <div className="flex flex-1 flex-col">
          <span className="text-base font-semibold">Documents</span>
          <span className="text-[13px] text-brown">{documents.length ? `${documents.length} saved` : 'Certificates and ID papers'}</span>
        </div>
        <button type="button" onClick={() => navigate('/health/documents')} className="flex min-h-10 items-center gap-1 rounded-3xl border-2 border-ink bg-white px-3 text-sm font-semibold">
          {documents.length ? 'See all' : 'Add'} <ChevronRight />
        </button>
      </section>

      <section aria-label="Vaccines" className="flex flex-col gap-2.5 rounded-[22px] border-[2.5px] border-ink bg-white p-3.5">
        <div className="flex items-baseline justify-between">
          <span className="text-base font-semibold">Vaccines</span>
          <Link to="/health/vaccines" className="text-[13px] font-semibold underline">See all</Link>
        </div>
        {vaccines.filter((v) => v.last_dose).slice(0, 3).map((v, i, arr) => {
          const s = vaccineStatus(v, today)
          return (
            <div key={v.id} className={cn('flex items-center gap-3', i < arr.length - 1 && 'border-b-2 border-[#F0E8D2] pb-2.5')}>
              <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-peach" aria-hidden="true"><SyringeIcon /></span>
              <div className="flex flex-1 flex-col">
                <span className="text-base font-semibold">{v.name}</span>
                <span className="text-[13px] text-brown">{s.nextDose ? `Next dose ${formatDate(s.nextDose)}` : 'No date yet'}</span>
              </div>
              <span className={cn('rounded-xl border-2 border-ink px-2.5 py-0.5 text-xs font-semibold', PILL[s.state])}>{STATE_LABEL[s.state]}</span>
            </div>
          )
        })}
        {missing && (
          <Link to="/health/vaccines" className="flex min-h-11 items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-ink text-sm font-semibold">
            <span aria-hidden="true">+</span>Add missing dates
          </Link>
        )}
      </section>

      <section aria-label="Next vet visit" className="flex items-center gap-3 rounded-[22px] border-[2.5px] border-ink bg-sky p-3.5">
        <span className="flex size-11 flex-none items-center justify-center rounded-[14px] bg-white"><Pip pose="ding" size={36} /></span>
        <div className="flex flex-1 flex-col">
          <span className="text-base font-semibold">Next vet visit</span>
          <span className="text-[13px] text-brown">{nextVisit ? `${nextVisit.title}, ${new Date(nextVisit.at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}` : 'Nothing booked yet'}</span>
        </div>
        <button type="button" onClick={() => navigate('/health/visits')} className="flex min-h-10 items-center gap-1 rounded-3xl border-2 border-ink bg-white px-3 text-sm font-semibold">
          {nextVisit ? 'See all' : 'Add visit'} <ChevronRight />
        </button>
      </section>
    </div>
  )
}

import { useState } from 'react'
import { useActivePet } from '@/features/pets/usePets'
import { ChevronRight } from '@/features/today/icons'
import { PageHeader } from '@/shared/layout/PageHeader'
import type { VetVisitRow } from '@/shared/lib/database.types'
import { Pip } from '@/shared/pip/Pip'
import { AddVisitDialog } from './AddVisitDialog'
import { useSaveVisit, useVisits } from './useHealth'

const fmt = (iso: string) => new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export function VetVisitsPage() {
  const { pet } = useActivePet()
  const { data: visits = [] } = useVisits(pet?.id)
  const save = useSaveVisit(pet?.id)
  const [dialog, setDialog] = useState<{ open: boolean; visit: VetVisitRow | null }>({ open: false, visit: null })
  const now = new Date().toISOString()
  const upcoming = visits.filter((v) => v.at >= now).sort((a, b) => a.at.localeCompare(b.at))
  const next = upcoming[0]
  const past = visits.filter((v) => v.at < now)
  const name = pet?.name ?? 'your pet'

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7">
      <PageHeader title="Vet visits" back="/health" />
      <h1 className="text-[26px] font-semibold leading-tight">{name}'s vet visits</h1>
      {next ? (
        <div className="flex flex-col gap-1 rounded-[22px] border-[2.5px] border-ink bg-sky p-4 shadow-[0_4px_0_#111]">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-brown">Next visit</span>
          <span className="text-xl font-semibold">{next.title}{next.vet_name ? ` with ${next.vet_name}` : ''}</span>
          <span className="text-sm text-brown">{fmt(next.at)}{next.clinic ? ` · ${next.clinic}` : ''}</span>
          <div className="mt-2 flex gap-2">
            {next.clinic && (
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(next.clinic)}`} target="_blank" rel="noreferrer" className="flex h-11 flex-1 items-center justify-center rounded-3xl border-[2.5px] border-ink bg-ink text-sm font-semibold text-white">Directions</a>
            )}
            <button type="button" onClick={() => setDialog({ open: true, visit: next })} className="h-11 flex-1 rounded-3xl border-[2.5px] border-ink bg-white text-sm font-semibold">Reschedule</button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-[22px] border-[2.5px] border-ink bg-sky p-4">
          <Pip pose="ding" size={56} />
          <div className="flex flex-col"><span className="font-semibold">Nothing booked yet</span><span className="text-sm text-brown">Add the next check-up so Pip can remind you.</span></div>
        </div>
      )}
      {past.length > 0 && <span className="text-base font-semibold">Past visits</span>}
      {past.map((v) => (
        <div key={v.id} className="flex min-h-15 items-center gap-3 rounded-[18px] border-[2.5px] border-ink bg-white px-3 py-2">
          <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-card text-lg" aria-hidden="true">🩺</span>
          <div className="flex flex-1 flex-col"><span className="text-base font-semibold">{v.title}</span><span className="text-[13px] text-brown">{fmtDay(v.at)}{v.vet_name ? `, ${v.vet_name}` : ''}</span></div>
          <ChevronRight />
        </div>
      ))}
      <div className="flex-1" />
      <button type="button" onClick={() => setDialog({ open: true, visit: null })} className="flex h-14 items-center justify-center gap-2 rounded-[28px] border-[2.5px] border-ink bg-ink text-[17px] font-semibold text-white shadow-[0_4px_0_#FFC531]">
        <span aria-hidden="true">+</span>Add a visit
      </button>
      {dialog.open && (
        <AddVisitDialog
          open
          initial={dialog.visit}
          pending={save.isPending}
          onOpenChange={(o) => !o && setDialog({ open: false, visit: null })}
          onSave={(v) => save.mutate({ id: dialog.visit?.id, visit: { title: v.title.trim(), vet_name: v.vet_name.trim() || null, clinic: v.clinic.trim() || null, at: new Date(v.at).toISOString() } }, { onSuccess: () => setDialog({ open: false, visit: null }) })}
        />
      )}
    </div>
  )
}

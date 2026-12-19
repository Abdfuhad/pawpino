import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useActivePet } from '@/features/pets/usePets'
import { BigButton } from '@/shared/components/BigButton'
import { PipSays } from '@/shared/components/PipSays'
import { BackArrow } from '@/shared/layout/PageHeader'
import { formatDate } from '@/shared/lib/dates'
import { Switch } from '@/shared/ui/switch'
import { AddDocumentDialog } from './AddDocumentDialog'
import type { VaccineRow } from '@/shared/lib/database.types'
import { useAddDocument, useSetVaccine, useVaccines } from './useHealth'

const HINT: Record<string, (name: string) => string> = {
  Rabies: () => 'Every year',
  DHPP: () => 'Distemper, parvo and more',
  Leptospirosis: () => 'Every year',
  'Kennel cough': (n) => `If ${n} meets lots of dogs`,
}

export function VaccinesPage() {
  const navigate = useNavigate()
  const { pet } = useActivePet()
  const { data: vaccines = [] } = useVaccines(pet?.id)
  const set = useSetVaccine(pet?.id)
  const addDocument = useAddDocument(pet?.id)
  const [editing, setEditing] = useState<string | null>(null)
  const [certFor, setCertFor] = useState<VaccineRow | null>(null)
  const name = pet?.name ?? 'your pet'
  const remind = vaccines.length > 0 && vaccines.every((v) => v.remind_days_before > 0)

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7 pt-4">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Back" onClick={() => navigate('/health')} className="flex size-11 items-center justify-center rounded-full border-2 border-ink bg-white"><BackArrow /></button>
        <span className="text-base font-semibold">{name}'s vaccines</span>
      </div>
      <PipSays pose="ding">Tell me when {name} had each shot. I'll remind you before the next one.</PipSays>
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-semibold leading-tight">When were the shots?</h1>
        <p className="text-[15px] text-brown">Skip any you don't know. You can add them later.</p>
      </div>
      <div className="flex flex-col gap-2.5">
        {vaccines.map((v) => (
          <div key={v.id} className="flex min-h-16 items-center gap-2.5 rounded-[18px] border-[2.5px] border-ink bg-white py-2 pl-3.5 pr-2">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-base font-semibold">{v.name}</span>
              <span className="text-[13px] text-brown">{(HINT[v.name] ?? (() => `Every ${v.interval_months} months`))(name)}</span>
            </div>
            {editing === v.id ? (
              <input
                type="date"
                aria-label={`${v.name} last dose`}
                autoFocus
                defaultValue={v.last_dose ?? ''}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => { if (e.target.value) { set.mutate({ id: v.id, patch: { last_dose: e.target.value } }); setEditing(null) } }}
                onBlur={() => setEditing(null)}
                className="h-11 rounded-3xl border-2 border-ink bg-paleyellow px-3 font-display text-sm font-semibold"
              />
            ) : (
              <button
                type="button"
                aria-label={`${v.name} date: ${v.last_dose ? formatDate(v.last_dose) : 'add date'}`}
                onClick={() => setEditing(v.id)}
                className={v.last_dose ? 'min-h-11 rounded-3xl border-2 border-ink bg-paleyellow px-3.5 text-sm font-semibold' : 'min-h-11 rounded-3xl border-2 border-dashed border-ink bg-white px-3.5 text-sm font-semibold'}
              >
                {v.last_dose ? formatDate(v.last_dose) : 'Add date'}
              </button>
            )}
            <button
              type="button"
              aria-label={`Add ${v.name} certificate`}
              onClick={() => setCertFor(v)}
              className="flex size-11 flex-none items-center justify-center rounded-full border-2 border-ink bg-peach text-lg"
            >
              <span aria-hidden="true">📎</span>
            </button>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3 rounded-[22px] border-[2.5px] border-ink bg-white px-3.5 py-3">
        <div className="flex flex-1 flex-col">
          <span className="text-base font-semibold">Remind me before each dose</span>
          <span className="text-[13px] text-brown">A week ahead</span>
        </div>
        <Switch
          checked={remind}
          aria-label="Remind me before each dose"
          onCheckedChange={(on) => vaccines.forEach((v) => set.mutate({ id: v.id, patch: { remind_days_before: on ? 7 : 0 } }))}
          className="h-7.5 w-13 border-2 border-ink data-[state=checked]:bg-ink data-[state=unchecked]:bg-white [&>span]:border-2 [&>span]:border-ink [&>span]:bg-yellow"
        />
      </div>
      {certFor && (
        <AddDocumentDialog
          open
          initial={{ kind: 'vaccination', title: `${certFor.name} certificate`, issued_on: certFor.last_dose ?? '' }}
          pending={addDocument.isPending}
          onOpenChange={(o) => !o && setCertFor(null)}
          onSave={(doc) => addDocument.mutate(doc, {
            onSuccess: () => {
              // the certificate's vaccination date is also the vaccine's last dose
              if (doc.issued_on && doc.issued_on !== certFor.last_dose) set.mutate({ id: certFor.id, patch: { last_dose: doc.issued_on } })
              setCertFor(null)
            },
          })}
        />
      )}
      <div className="flex-1" />
      <BigButton onClick={() => navigate('/health')}>Save dates</BigButton>
      <button type="button" onClick={() => navigate('/health')} className="min-h-11 text-[15px] font-medium underline">I'll do this later</button>
    </div>
  )
}

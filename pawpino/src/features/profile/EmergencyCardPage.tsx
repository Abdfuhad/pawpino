import { useState } from 'react'
import { useVaccines, useWeights } from '@/features/health/useHealth'
import { vaccineSummary } from '@/features/health/vaccines'
import { SEX_LABEL } from '@/features/pets/labels'
import { PetAvatar } from '@/features/pets/PetAvatar'
import { PawIcon } from '@/features/today/icons'
import { useActivePet } from '@/features/pets/usePets'
import { PageHeader } from '@/shared/layout/PageHeader'
import { toLocalDate } from '@/shared/lib/dates'
import { telHref } from '@/shared/lib/phone'
import { BigButton } from '@/shared/components/BigButton'
import { Field } from '@/shared/components/Field'
import type { EmergencyInfoRow } from '@/shared/lib/database.types'
import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/dialog'
import { Switch } from '@/shared/ui/switch'
import { useEmergencyInfo, useSaveEmergencyInfo } from './useEmergencyInfo'

export function EmergencyCardPage() {
  const { pet } = useActivePet()
  const { data: info } = useEmergencyInfo(pet?.id)
  const { data: weights = [] } = useWeights(pet?.id)
  const { data: vaccines = [] } = useVaccines(pet?.id)
  const save = useSaveEmergencyInfo(pet?.id)
  const [editing, setEditing] = useState(false)
  if (!pet) return null
  const latest = [...weights].sort((a, b) => b.measured_on.localeCompare(a.measured_on))[0]
  const line = [pet.breed, latest && `${latest.kg} kg`, SEX_LABEL[pet.sex].toLowerCase()].filter(Boolean).join(', ')
  const lost = info?.lost_mode ?? false
  const rows = [
    ['Vet', [info?.vet_name, info?.vet_phone].filter(Boolean).join(', ')],
    ['Allergies', info?.allergies],
    ['Vaccines', vaccineSummary(vaccines, toLocalDate())],
    ['Owner', [info?.owner_name, info?.owner_phone].filter(Boolean).join(', ')],
  ] as const

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Emergency card" back="/profile" />
      <div className="flex flex-1 flex-col gap-4 px-6 pb-7 pt-2">
        <div className="flex flex-col gap-1">
          <h2 className="text-[26px] font-semibold leading-tight">If {pet.name} needs help fast</h2>
          <p className="text-[15px] text-brown">Show this to a vet or a finder.</p>
        </div>
        <section
          aria-label="Emergency details"
          className={`relative flex min-h-[230px] flex-col gap-3 overflow-hidden rounded-[22px] border-[2.5px] border-ink p-4 shadow-[0_6px_0_#111] ${lost ? 'bg-[linear-gradient(135deg,#FF8F7A_0%,#E8534A_100%)]' : 'bg-[linear-gradient(135deg,#FFE27A_0%,#FFC531_55%,#F2A65A_100%)]'}`}
        >
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-8 rotate-[-18deg] opacity-[0.09]"><PawIcon size={190} color="#111" /></span>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">Pawpino · Pet ID</span>
            {lost && <span className="rounded-full border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide">Lost pet</span>}
          </div>
          <div className="flex items-center gap-3">
            <PetAvatar pet={pet} size={56} className="flex-none rounded-2xl" />
            <div className="min-w-0">
              <p className="truncate text-[24px] font-semibold leading-tight">{pet.name}</p>
              <p className="text-sm">{line}</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5">
            {rows.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] opacity-70">{k}</dt>
                <dd className="break-words text-[14px] font-semibold leading-snug">{v || 'Not added yet'}</dd>
              </div>
            ))}
          </dl>
        </section>
        <button type="button" onClick={() => setEditing(true)} className="min-h-11 self-start text-[15px] font-semibold underline">Edit details</button>
        <div className="flex-1" />
        {info?.vet_phone ? (
          <a href={telHref(info.vet_phone)} className="flex min-h-14 items-center justify-center rounded-3xl border-[2.5px] border-ink bg-coral text-lg font-semibold text-white shadow-[0_4px_0_#111]">Call vet now</a>
        ) : (
          <p className="text-center text-sm text-brown">Add a vet number to call them from here.</p>
        )}
        <label className="flex min-h-14 items-center justify-between gap-3 rounded-[20px] border-[2.5px] border-ink bg-white px-4">
          <span className="text-[15px] font-medium">Lost {pet.name}? Turn on lost pet mode</span>
          <Switch checked={lost} aria-label="Lost pet mode" onCheckedChange={(v) => save.mutate({ ...info, lost_mode: v })} />
        </label>
      </div>
      {editing && <EditDetails initial={info ?? null} pending={save.isPending} onClose={() => setEditing(false)} onSave={(v) => save.mutate({ ...info, ...v }, { onSuccess: () => setEditing(false) })} />}
    </div>
  )
}

type Details = Pick<EmergencyInfoRow, 'vet_name' | 'vet_phone' | 'allergies' | 'owner_name' | 'owner_phone'>
const FIELDS: { k: keyof Details; label: string; placeholder: string; type?: string }[] = [
  { k: 'vet_name', label: 'Vet name', placeholder: 'Dr. Rao' },
  { k: 'vet_phone', label: 'Vet phone', placeholder: '98765 43210', type: 'tel' },
  { k: 'allergies', label: 'Allergies', placeholder: 'Chicken, dust' },
  { k: 'owner_name', label: 'Your name', placeholder: 'Asha' },
  { k: 'owner_phone', label: 'Your phone', placeholder: '91234 56789', type: 'tel' },
]

function EditDetails({ initial, pending, onClose, onSave }: { initial: Details | null; pending: boolean; onClose: () => void; onSave: (v: Details) => void }) {
  const [v, setV] = useState<Details>({ vet_name: initial?.vet_name ?? '', vet_phone: initial?.vet_phone ?? '', allergies: initial?.allergies ?? '', owner_name: initial?.owner_name ?? '', owner_phone: initial?.owner_phone ?? '' })
  const trimmed = () => Object.fromEntries(Object.entries(v).map(([k, val]) => [k, (val ?? '').trim() || null])) as Details
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="w-[342px] gap-3 rounded-[28px] border-[2.5px] border-ink bg-cream p-5 font-display text-ink">
        <DialogTitle className="text-[22px] font-semibold">Emergency details</DialogTitle>
        {FIELDS.map((f) => (
          <Field key={f.k} label={f.label} type={f.type} placeholder={f.placeholder} value={v[f.k] ?? ''} onChange={(e) => setV({ ...v, [f.k]: e.target.value })} />
        ))}
        <BigButton disabled={pending} onClick={() => onSave(trimmed())}>Save details</BigButton>
      </DialogContent>
    </Dialog>
  )
}

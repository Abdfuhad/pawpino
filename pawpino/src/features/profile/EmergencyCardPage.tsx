import { useVaccines, useWeights } from '@/features/health/useHealth'
import { vaccineSummary } from '@/features/health/vaccines'
import { SEX_LABEL } from '@/features/pets/labels'
import { useActivePet } from '@/features/pets/usePets'
import { PageHeader } from '@/shared/layout/PageHeader'
import { toLocalDate } from '@/shared/lib/dates'
import { telHref } from '@/shared/lib/phone'
import { Switch } from '@/shared/ui/switch'
import { useEmergencyInfo, useSaveEmergencyInfo } from './useEmergencyInfo'

export function EmergencyCardPage() {
  const { pet } = useActivePet()
  const { data: info } = useEmergencyInfo(pet?.id)
  const { data: weights = [] } = useWeights(pet?.id)
  const { data: vaccines = [] } = useVaccines(pet?.id)
  const save = useSaveEmergencyInfo(pet?.id)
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
        <section aria-label="Emergency details" className={`flex flex-col gap-3 rounded-[22px] border-[2.5px] border-ink p-4 shadow-[0_5px_0_#111] ${lost ? 'bg-coral/20' : 'bg-card'}`}>
          <div>
            <p className="text-[22px] font-semibold leading-tight">{pet.name}</p>
            <p className="text-sm text-brown">{line}</p>
          </div>
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-col border-t-2 border-sand pt-2.5">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-brown">{k}</span>
              <span className="text-[15px] font-medium">{v || 'Not added yet'}</span>
            </div>
          ))}
        </section>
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
    </div>
  )
}

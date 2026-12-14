import { Link } from 'react-router'
import type { Pet } from '@/features/pets/petsApi'
import { forPet, weightTipsFor } from '@/features/tips/tips'
import { cn } from '@/shared/lib/utils'
import { monthlyChangeNote, STATUS_LABEL, typicalLabel, weightNote, weightStatus, type WeightStatus } from './weight'

const PILL: Record<WeightStatus, string> = { under: 'bg-sky', healthy: 'bg-mint', over: 'bg-peach', growing: 'bg-lilac', unknown: 'bg-white border-dashed' }

type Props = { pet: Pet; latestKg?: number; monthAgoKg?: number; onAdd: () => void }

/** Is the pet over, under or in its healthy range? With a note and the tips for that result. */
export function WeightCheck({ pet, latestKg, monthAgoKg, onAdd }: Props) {
  const { status, offBy, range, source } = weightStatus(latestKg, pet)
  const change = latestKg !== undefined && monthAgoKg !== undefined ? monthlyChangeNote(latestKg, monthAgoKg) : null
  const tips = weightTipsFor(pet, status).slice(0, 2)
  return (
    <section aria-label="Weight check" className="flex flex-col gap-2.5 rounded-[22px] border-[2.5px] border-ink bg-white p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-base font-semibold">Weight check</span>
        <span className={cn('rounded-xl border-2 border-ink px-2.5 py-0.5 text-xs font-semibold', PILL[status])}>{STATUS_LABEL[status]}</span>
      </div>
      <p className="text-[15px] leading-snug">{weightNote({ status, name: pet.name, offBy, hasWeight: latestKg !== undefined, ageBand: pet.age_band, species: pet.species })}</p>
      {change && <p className="text-[13px] font-semibold text-brown">{change}</p>}
      {range && status !== 'growing' && (
        <span className="text-[13px] text-brown">
          {source === 'saved' ? `Healthy range ${range.min}–${range.max} kg` : `Typical range ${range.min}–${range.max} kg for ${typicalLabel(pet)}. Set your vet's range for a closer check.`}
        </span>
      )}
      {tips.map((t) => (
        <Link key={t.slug} to={`/tips/${t.slug}`} className="flex min-h-11 items-center justify-between gap-2 rounded-2xl border-2 border-ink bg-card px-3 py-2 text-[14px] font-semibold">
          <span>{forPet(t.title, pet.name)}</span><span aria-hidden="true">›</span>
        </Link>
      ))}
      <button type="button" onClick={onAdd} className="flex min-h-11 items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-ink text-sm font-semibold">
        <span aria-hidden="true">+</span>{latestKg === undefined ? 'Add weight' : 'Add a new weight'}
      </button>
    </section>
  )
}

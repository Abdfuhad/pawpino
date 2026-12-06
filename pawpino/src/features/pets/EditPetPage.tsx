import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { AGE_BANDS } from '@/features/onboarding/AgeStep'
import { BigButton } from '@/shared/components/BigButton'
import { ChoiceChip } from '@/shared/components/ChoiceChip'
import { Field } from '@/shared/components/Field'
import { PageHeader } from '@/shared/layout/PageHeader'
import type { PetSex, Species } from '@/shared/lib/database.types'
import { SEX_LABEL, SPECIES_LABEL } from './labels'
import { usePets, useUpdatePet } from './usePets'

export function EditPetPage() {
  const { petId } = useParams()
  const navigate = useNavigate()
  const { data: pets } = usePets()
  const pet = pets?.find((p) => p.id === petId)
  const update = useUpdatePet()
  const [form, setForm] = useState(() => pet && { name: pet.name, breed: pet.breed ?? '', species: pet.species, sex: pet.sex, age_band: pet.age_band, walk_goal_min: pet.walk_goal_min, meals_per_day: pet.meals_per_day })

  if (!pet) return <PageHeader title="Edit pet" back="/profile" />
  const f = form ?? { name: pet.name, breed: pet.breed ?? '', species: pet.species, sex: pet.sex, age_band: pet.age_band, walk_goal_min: pet.walk_goal_min, meals_per_day: pet.meals_per_day }

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7">
      <PageHeader title={`Edit ${pet.name}`} back="/profile" />
      <Field label="Name" value={f.name} onChange={(e) => setForm({ ...f, name: e.target.value })} />
      <Field label="Breed" hint="(optional)" value={f.breed} onChange={(e) => setForm({ ...f, breed: e.target.value })} />
      <fieldset><legend className="mb-2 text-sm font-semibold">Kind</legend>
        <div className="flex gap-2" role="radiogroup">{(Object.keys(SPECIES_LABEL) as Species[]).map((s) => <ChoiceChip key={s} mode="radio" label={SPECIES_LABEL[s]} selected={f.species === s} onSelect={() => setForm({ ...f, species: s })} />)}</div>
      </fieldset>
      <fieldset><legend className="mb-2 text-sm font-semibold">Male or female?</legend>
        <div className="flex gap-2" role="radiogroup">{(Object.keys(SEX_LABEL) as PetSex[]).map((s) => <ChoiceChip key={s} mode="radio" label={SEX_LABEL[s]} selected={f.sex === s} onSelect={() => setForm({ ...f, sex: s })} />)}</div>
      </fieldset>
      <fieldset><legend className="mb-2 text-sm font-semibold">Age</legend>
        <div className="flex flex-col gap-2" role="radiogroup">{AGE_BANDS.map((a) => <ChoiceChip key={a.v} variant="card" mode="radio" label={a.label} hint={a.hint} selected={f.age_band === a.v} onSelect={() => setForm({ ...f, age_band: a.v })} />)}</div>
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Walk goal (min)" type="number" min={10} max={120} step={5} value={f.walk_goal_min} onChange={(e) => setForm({ ...f, walk_goal_min: Number(e.target.value) })} />
        <Field label="Meals a day" type="number" min={1} max={6} value={f.meals_per_day} onChange={(e) => setForm({ ...f, meals_per_day: Number(e.target.value) })} />
      </div>
      <div className="flex-1" />
      <BigButton
        disabled={!f.name.trim() || update.isPending}
        onClick={() => update.mutate({ id: pet.id, patch: { ...f, breed: f.breed.trim() || null, name: f.name.trim() } }, { onSuccess: () => navigate('/profile'), onError: (e) => toast.error(e.message) })}
      >
        Save changes
      </BigButton>
    </div>
  )
}

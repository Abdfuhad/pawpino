import type { AgeBand, DogSize, Species } from '@/shared/lib/database.types'

export type WeightStatus = 'under' | 'healthy' | 'over' | 'growing' | 'unknown'
export type WeightRange = { min: number; max: number }
/** Where the range came from: typed in by the owner (from their vet), or the built-in typical one. */
export type RangeSource = 'saved' | 'typical'

export const DOG_SIZES: { v: DogSize; label: string; hint: string }[] = [
  { v: 'small', label: 'Small', hint: 'under 10 kg grown' },
  { v: 'medium', label: 'Medium', hint: '10 to 25 kg' },
  { v: 'large', label: 'Large', hint: 'over 25 kg' },
]
// Typical adult ranges. A guide only: a vet's body-condition check beats any table.
const DOG_RANGE: Record<DogSize, WeightRange> = { small: { min: 4, max: 10 }, medium: { min: 10, max: 25 }, large: { min: 25, max: 40 } }
const CAT_RANGE: WeightRange = { min: 3.5, max: 5.5 }

type PetWeightInfo = { species: Species; age_band: AgeBand; ideal_kg_min: number | null; ideal_kg_max: number | null; size_class?: DogSize | null }

export function savedRange(pet: Pick<PetWeightInfo, 'ideal_kg_min' | 'ideal_kg_max'>): WeightRange | null {
  return pet.ideal_kg_min != null && pet.ideal_kg_max != null ? { min: Number(pet.ideal_kg_min), max: Number(pet.ideal_kg_max) } : null
}

/** What a typical adult of this kind weighs: a cat, or a dog once its size is known. */
export function typicalRange(pet: Pick<PetWeightInfo, 'species' | 'size_class'>): WeightRange | null {
  if (pet.species === 'cat') return CAT_RANGE
  if (pet.species === 'dog' && pet.size_class) return DOG_RANGE[pet.size_class]
  return null
}

export function typicalLabel(pet: Pick<PetWeightInfo, 'species' | 'size_class'>): string {
  return pet.species === 'dog' && pet.size_class ? `a typical ${pet.size_class} dog` : 'a typical cat'
}

export type WeightResult = { status: WeightStatus; offBy: number; range: WeightRange | null; source: RangeSource | null }

/** The owner's range wins, else the typical one. Pets under a year are still growing, and only their age band is known, so no verdict. */
export function weightStatus(kg: number | undefined, pet: PetWeightInfo): WeightResult {
  if (pet.age_band === 'under_1') return { status: 'growing', offBy: 0, range: null, source: null }
  const saved = savedRange(pet)
  const range = saved ?? typicalRange(pet)
  const source: RangeSource | null = saved ? 'saved' : range ? 'typical' : null
  if (kg === undefined || !range) return { status: 'unknown', offBy: 0, range, source }
  if (kg > range.max) return { status: 'over', offBy: kg - range.max, range, source }
  if (kg < range.min) return { status: 'under', offBy: range.min - kg, range, source }
  return { status: 'healthy', offBy: 0, range, source }
}

export const STATUS_LABEL: Record<WeightStatus, string> = { under: 'Underweight', healthy: 'Healthy', over: 'Overweight', growing: 'Growing', unknown: 'Not set' }

type NoteInput = { status: WeightStatus; name: string; offBy: number; hasWeight: boolean; ageBand: AgeBand; species: Species }

/** What to say about the result, with a sentence that depends on the pet's age. */
export function weightNote({ status, name, offBy, hasWeight, ageBand, species }: NoteInput): string {
  const kg = offBy.toFixed(1)
  const senior = ageBand === '8_plus'
  switch (status) {
    case 'over':
      return `${name} is ${kg} kg above the range. ` + (senior
        ? `At ${name}'s age, extra weight is hard on stiff joints. Plan gentle changes with your vet.`
        : `Extra weight strains the joints and heart. Measure meals, go easy on treats and add a little more play. Check with your vet before changing food.`)
    case 'under':
      return `${name} is ${kg} kg below the range. ` + (senior
        ? `Older pets can lose weight from illness, so book a vet check soon rather than waiting.`
        : `Check the food amount and meal times. If the weight keeps dropping, or ${name} seems tired or off food, see your vet.`)
    case 'healthy':
      return `${name} is in the healthy range. ` + (species === 'dog' && ageBand === '1_3' ? `Some bigger dogs keep filling out until about 2 years, so keep weighing monthly.` : senior ? `Weigh every month or two: in older pets a change is worth noticing early.` : `Keep weighing about once a month.`)
    case 'growing': return `${name} is still growing, so a healthy weight range does not apply yet. Weigh once a month and share it with your vet.`
    default: return hasWeight ? (species === 'dog' ? `Pick ${name}'s size and Pawpino will check the weight against a typical range.` : `Set a healthy range, ideally from your vet, and Pawpino will tell you if ${name} is over or under.`) : `Add ${name}'s weight to start tracking.`
  }
}

/** A big change in a month is worth a vet's attention in either direction. */
export function monthlyChangeNote(latestKg: number, monthAgoKg: number): string | null {
  const pct = ((latestKg - monthAgoKg) / monthAgoKg) * 100
  return Math.abs(pct) >= 10 ? `That is ${pct > 0 ? 'up' : 'down'} ${Math.abs(pct).toFixed(0)}% in a month. Mention it to your vet.` : null
}

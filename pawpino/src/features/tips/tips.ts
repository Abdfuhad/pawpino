import type { AgeBand, Species } from '@/shared/lib/database.types'
import { pipKindFor, type PipSpecies } from '@/shared/pip/species'
import tipsJson from './tips.json'

export type TipCategory = 'food' | 'health' | 'training' | 'exercise'
export type Tip = {
  slug: string
  title: string
  teaser: string
  category: TipCategory
  readMin: number
  species: Species[]
  /** Narrows an 'other' tip to these kinds (rabbit, hamster, guinea, parrot). Absent means every pet its species list covers. */
  pets?: PipSpecies[]
  ageBands: AgeBand[]
  sections: { heading: string; body: string }[]
  logPrompt?: string
  /** Shown on the Health page for these weight results only, not in the general tip lists. */
  forWeight?: ('under' | 'healthy' | 'over' | 'growing' | 'unknown')[]
}

export const ALL_TIPS = tipsJson as Tip[]
export const CATEGORY_LABEL: Record<TipCategory, string> = { food: 'Food', health: 'Health', training: 'Training', exercise: 'Exercise' }

export function tipsFor(pet: { species: Species; age_band: AgeBand; breed?: string | null }, all: Tip[] = ALL_TIPS): Tip[] {
  const kind = pipKindFor(pet.species, pet.breed)
  return all.filter((t) => !t.forWeight && t.species.includes(pet.species) && t.ageBands.includes(pet.age_band) && (!t.pets || t.pets.includes(kind)))
}

/** Weight tips for a pet's result, the ones written for its age first (a senior tip before the general one). */
export function weightTipsFor(pet: { species: Species; age_band?: AgeBand }, status: NonNullable<Tip['forWeight']>[number], all: Tip[] = ALL_TIPS): Tip[] {
  return all
    .filter((t) => t.forWeight?.includes(status) && t.species.includes(pet.species) && (!pet.age_band || t.ageBands.includes(pet.age_band)))
    .sort((a, b) => a.ageBands.length - b.ageBands.length)
}

/** Deterministic pick for a date: same tip all day, a different one most days. */
export function tipOfTheDay(tips: Tip[], date: string): Tip | undefined {
  if (tips.length === 0) return undefined
  let h = 0
  for (const ch of date) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return tips[h % tips.length]
}

/** `count` different tips for a date: the same ones all day, a different set most days. */
export function tipsOfTheDay(tips: Tip[], date: string, count = 3): Tip[] {
  if (tips.length === 0) return []
  const first = tips.indexOf(tipOfTheDay(tips, date)!)
  return Array.from({ length: Math.min(count, tips.length) }, (_, i) => tips[(first + i) % tips.length])
}

/** Replace the placeholder pet name used in tip copy. */
export const forPet = (text: string, name: string) => text.replaceAll('{pet}', name)

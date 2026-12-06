import type { AgeBand, Species } from '@/shared/lib/database.types'
import tipsJson from './tips.json'

export type TipCategory = 'food' | 'health' | 'training' | 'exercise'
export type Tip = {
  slug: string
  title: string
  teaser: string
  category: TipCategory
  readMin: number
  species: Species[]
  ageBands: AgeBand[]
  sections: { heading: string; body: string }[]
  logPrompt?: string
}

export const ALL_TIPS = tipsJson as Tip[]
export const CATEGORY_LABEL: Record<TipCategory, string> = { food: 'Food', health: 'Health', training: 'Training', exercise: 'Exercise' }

export function tipsFor(pet: { species: Species; age_band: AgeBand }, all: Tip[] = ALL_TIPS): Tip[] {
  return all.filter((t) => t.species.includes(pet.species) && t.ageBands.includes(pet.age_band))
}

/** Deterministic pick for a date: same tip all day, a different one most days. */
export function tipOfTheDay(tips: Tip[], date: string): Tip | undefined {
  if (tips.length === 0) return undefined
  let h = 0
  for (const ch of date) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return tips[h % tips.length]
}

/** Replace the placeholder pet name used in tip copy. */
export const forPet = (text: string, name: string) => text.replaceAll('{pet}', name)

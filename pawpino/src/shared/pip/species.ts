import { useSyncExternalStore } from 'react'
import type { Species } from '@/shared/lib/database.types'

export type CommonPet = 'rabbit' | 'hamster' | 'guinea pig' | 'parrot'
export type PipSpecies = 'dog' | 'cat' | 'rabbit' | 'hamster' | 'guinea' | 'parrot' | 'other'
const KEY = 'pawpino.pipSpecies' // cleared on sign-out with the other pawpino.* keys
const KINDS: readonly PipSpecies[] = ['dog', 'cat', 'rabbit', 'hamster', 'guinea', 'parrot', 'other']
const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb) } }
const read = (): PipSpecies => {
  const v = localStorage.getItem(KEY) as PipSpecies | null
  return v && KINDS.includes(v) ? v : 'dog'
}

/** The common pet in a saved type ("Rabbit", "rabbit · Holland Lop", "Guinea pigs"), else null. */
export function commonPetType(breed: string | null | undefined): CommonPet | null {
  const t = (breed ?? '').split('·')[0].trim().toLowerCase().replace(/s$/, '')
  return t === 'rabbit' || t === 'hamster' || t === 'guinea pig' || t === 'parrot' ? t : null
}

/** Which Pip to draw: dogs and cats as themselves, common "other" pets by their type, any other pet the generic critter. */
export function pipKindFor(species: Species, breed?: string | null): PipSpecies {
  if (species !== 'other') return species
  const t = commonPetType(breed)
  return t === 'guinea pig' ? 'guinea' : t ?? 'other'
}

/** The pet type every Pip and task icon follows. */
export function setPipSpecies(species: Species | undefined, breed?: string | null) {
  if (!species) return
  const next = pipKindFor(species, breed)
  if (read() === next) return
  localStorage.setItem(KEY, next)
  listeners.forEach((l) => l())
}

export function usePipSpecies(): PipSpecies {
  return useSyncExternalStore(subscribe, read, () => 'dog')
}

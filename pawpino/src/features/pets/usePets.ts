import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { setPipSpecies } from '@/shared/pip/species'
import { queryKeys } from '@/shared/lib/queryKeys'
import { listPets, updatePet, type Pet } from './petsApi'

const ACTIVE_KEY = 'pawpino.activePetId'
const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb) } }
const getActiveId = () => localStorage.getItem(ACTIVE_KEY)

export function setActivePetId(id: string) {
  localStorage.setItem(ACTIVE_KEY, id)
  listeners.forEach((l) => l())
}

export function usePets() {
  return useQuery({ queryKey: queryKeys.pets.all(), queryFn: listPets })
}

export function useActivePet(): { pet: Pet | undefined; pets: Pet[]; isLoading: boolean; isOffline: boolean; setActivePetId: (id: string) => void } {
  const { data, isPending, fetchStatus } = usePets()
  const pets = data ?? []
  // Pending with the fetch paused means no network and nothing cached yet.
  const isOffline = isPending && fetchStatus === 'paused'
  const activeId = useSyncExternalStore(subscribe, getActiveId, () => null)
  const pet = pets.find((p) => p.id === activeId) ?? pets[0]
  useEffect(() => setPipSpecies(pet?.species, pet?.breed), [pet?.species, pet?.breed])
  return { pet, pets, isLoading: isPending, isOffline, setActivePetId: useCallback(setActivePetId, []) }
}

export function useUpdatePet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Parameters<typeof updatePet>[1] }) => updatePet(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.pets.all() }),
  })
}

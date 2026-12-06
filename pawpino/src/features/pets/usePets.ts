import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useSyncExternalStore } from 'react'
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

export function useActivePet(): { pet: Pet | undefined; pets: Pet[]; isLoading: boolean; setActivePetId: (id: string) => void } {
  const { data: pets = [], isLoading } = usePets()
  const activeId = useSyncExternalStore(subscribe, getActiveId, () => null)
  const pet = pets.find((p) => p.id === activeId) ?? pets[0]
  return { pet, pets, isLoading, setActivePetId: useCallback(setActivePetId, []) }
}

export function useUpdatePet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Parameters<typeof updatePet>[1] }) => updatePet(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.pets.all() }),
  })
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/shared/lib/queryKeys'
import { toLocalDate } from '@/shared/lib/dates'
import * as docs from './documentsApi'
import * as api from './healthApi'

const opts = (petId: string | undefined) => ({ enabled: !!petId })

export function useVaccines(petId: string | undefined) {
  return useQuery({ queryKey: queryKeys.health.vaccines(petId ?? ''), queryFn: () => api.fetchVaccines(petId!), ...opts(petId) })
}
export function useSetVaccine(petId: string | undefined) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Parameters<typeof api.updateVaccine>[1] }) => api.updateVaccine(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.health.vaccines(petId ?? '') }),
    onError: (e: Error) => toast.error(e.message),
  })
}
export function useVisits(petId: string | undefined) {
  return useQuery({ queryKey: queryKeys.health.visits(petId ?? ''), queryFn: () => api.fetchVisits(petId!), ...opts(petId) })
}
export function useSaveVisit(petId: string | undefined) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, visit }: { id?: string; visit: Omit<Parameters<typeof api.insertVisit>[0], 'pet_id'> }) =>
      id ? api.updateVisit(id, visit) : api.insertVisit({ ...visit, pet_id: petId! }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.health.visits(petId ?? '') }),
    onError: (e: Error) => toast.error(e.message),
  })
}
export function useWeights(petId: string | undefined) {
  return useQuery({ queryKey: queryKeys.health.weights(petId ?? ''), queryFn: () => api.fetchWeights(petId!), ...opts(petId) })
}
export function useAddWeight(petId: string | undefined) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (kg: number) => api.insertWeight(petId!, kg, toLocalDate()),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.health.weights(petId ?? '') }),
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useDocuments(petId: string | undefined) {
  return useQuery({ queryKey: queryKeys.health.documents(petId ?? ''), queryFn: () => docs.fetchDocuments(petId!), ...opts(petId) })
}
export function useAddDocument(petId: string | undefined) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (doc: docs.NewDocument) => docs.uploadDocument(petId!, doc),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.health.documents(petId ?? '') }),
    onError: (e: Error) => toast.error(e.message),
  })
}
export function useDeleteDocument(petId: string | undefined) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: docs.deleteDocument,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.health.documents(petId ?? '') }),
    onError: (e: Error) => toast.error(e.message),
  })
}

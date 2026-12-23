import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/shared/lib/queryKeys'
import { createInvite, getInvite, listMembers, removeMember } from './familyApi'

export const useInvite = (petId?: string) =>
  useQuery({ queryKey: queryKeys.family.invite(petId ?? ''), queryFn: () => getInvite(petId!), enabled: !!petId })

export function useCreateInvite(petId?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => createInvite(petId!),
    onSuccess: (invite) => qc.setQueryData(queryKeys.family.invite(petId!), invite),
  })
}

export const useMembers = (petId?: string) =>
  useQuery({ queryKey: queryKeys.family.members(petId ?? ''), queryFn: () => listMembers(petId!), enabled: !!petId })

/** Admin removes a member, or a member leaves: either way the lists refresh. */
export function useRemoveMember(petId?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) => removeMember(petId!, userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.family.members(petId!) })
      qc.invalidateQueries({ queryKey: queryKeys.pets.all() })
    },
  })
}

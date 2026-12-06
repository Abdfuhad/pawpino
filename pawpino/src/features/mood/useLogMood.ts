import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/shared/lib/queryKeys'
import { upsertMood, type MoodInput } from './moodApi'

export type { MoodInput }

export function useLogMood(petId: string | undefined) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: MoodInput) => upsertMood(petId!, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.mood.byPet(petId ?? '') }),
    onError: (e: Error) => toast.error(e.message),
  })
}

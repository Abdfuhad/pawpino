import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Database, EmergencyInfoRow } from '@/shared/lib/database.types'
import { queryKeys } from '@/shared/lib/queryKeys'
import { supabase } from '@/shared/lib/supabase'

type Insert = Database['public']['Tables']['emergency_info']['Insert']

export async function fetchEmergencyInfo(petId: string): Promise<EmergencyInfoRow | null> {
  const { data, error } = await supabase.from('emergency_info').select().eq('pet_id', petId).maybeSingle()
  if (error) throw new Error(error.message)
  return (data as EmergencyInfoRow | null) ?? null
}

export function useEmergencyInfo(petId: string | undefined) {
  return useQuery({ queryKey: queryKeys.health.emergency(petId ?? ''), queryFn: () => fetchEmergencyInfo(petId!), enabled: !!petId })
}

export function useSaveEmergencyInfo(petId: string | undefined) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (patch: Omit<Insert, 'pet_id'>) => {
      const { error } = await supabase.from('emergency_info').upsert({ pet_id: petId!, ...patch })
      if (error) throw new Error(error.message)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.health.emergency(petId ?? '') }),
    onError: (e: Error) => toast.error(e.message),
  })
}


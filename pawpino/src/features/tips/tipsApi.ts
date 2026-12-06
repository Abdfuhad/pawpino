import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useSession } from '@/features/auth/useSession'
import { queryKeys } from '@/shared/lib/queryKeys'
import { supabase } from '@/shared/lib/supabase'

export async function fetchSavedTips(): Promise<string[]> {
  const { data, error } = await supabase.from('saved_tips').select('tip_slug')
  if (error) throw new Error(error.message)
  return (data ?? []).map((r) => (r as { tip_slug: string }).tip_slug)
}

export function useSavedTips() {
  return useQuery({ queryKey: queryKeys.tips.saved(), queryFn: fetchSavedTips })
}

export function useToggleSavedTip() {
  const qc = useQueryClient()
  const { session } = useSession()
  return useMutation({
    mutationFn: async ({ slug, saved }: { slug: string; saved: boolean }) => {
      const r = saved
        ? await supabase.from('saved_tips').delete().eq('tip_slug', slug)
        : await supabase.from('saved_tips').insert({ user_id: session!.user.id, tip_slug: slug })
      if (r.error) throw new Error(r.error.message)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.tips.saved() }),
    onError: (e: Error) => toast.error(e.message),
  })
}

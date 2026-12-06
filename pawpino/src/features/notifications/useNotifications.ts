import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/shared/lib/queryKeys'
import { fetchNotifications, markAllRead } from './notificationsApi'

export function useNotifications() {
  return useQuery({ queryKey: queryKeys.notifications.all(), queryFn: fetchNotifications })
}

export function useMarkAllRead() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: markAllRead, onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.notifications.all() }) })
}

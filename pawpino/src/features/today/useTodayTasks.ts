import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { LogStatus } from '@/shared/lib/database.types'
import { toLocalDate } from '@/shared/lib/dates'
import { queryKeys } from '@/shared/lib/queryKeys'
import { deleteTaskLog, fetchTodayTasks, isNetworkError, upsertTaskLog, type TodayTask } from './tasksApi'

export function useTodayTasks(petId: string | undefined, date = toLocalDate()) {
  return useQuery({
    queryKey: queryKeys.tasks.today(petId ?? '', date),
    queryFn: () => fetchTodayTasks(petId!, date),
    enabled: !!petId,
  })
}

/** Optimistic: the tick shows at once; it is undone only if the server actually rejects the write. */
export function useLogTask(petId: string, date = toLocalDate()) {
  const qc = useQueryClient()
  const key = queryKeys.tasks.today(petId, date)
  return useMutation({
    // status null = undo: the log is removed and the task is open again.
    mutationFn: ({ taskId, status }: { taskId: string; status: LogStatus | null }) =>
      status ? upsertTaskLog({ taskId, petId, date, status }) : deleteTaskLog(taskId, date),
    onMutate: async ({ taskId, status }) => {
      await qc.cancelQueries({ queryKey: key })
      const previous = qc.getQueryData<TodayTask[]>(key)
      qc.setQueryData<TodayTask[]>(key, (old) =>
        old?.map((t) =>
          t.id === taskId
            ? { ...t, log: status ? { id: `local-${taskId}`, task_id: taskId, pet_id: petId, done_on: date, status, done_at: new Date().toISOString() } : null }
            : t,
        ),
      )
      return { previous }
    },
    onError: (e, _vars, ctx) => {
      if (!isNetworkError(e) && ctx?.previous) qc.setQueryData(key, ctx.previous)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key })
      qc.invalidateQueries({ queryKey: queryKeys.tasks.logs(petId) })
    },
  })
}

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useSyncNotifications } from '@/features/notifications/useSyncNotifications'
import { DocumentsCard } from '@/features/health/DocumentsCard'
import { useVaccines, useVisits } from '@/features/health/useHealth'
import { useActivePet } from '@/features/pets/usePets'
import { useStreak } from '@/features/streak/useStreak'
import { WeekDots } from '@/features/streak/WeekDots'
import { EmptyState } from '@/shared/components/EmptyState'
import { TabHeader } from '@/shared/layout/TabHeader'
import { Pip } from '@/shared/pip/Pip'
import { AddTaskDialog } from './AddTaskDialog'
import { AllDoneCard } from './AllDoneCard'
import { TodayTips } from './TodayTips'
import { nextVisit, UpcomingVisitCard } from './UpcomingVisitCard'
import { ComingUpList } from './ComingUpList'
import { greetingFor, nextTask } from './greeting'
import { RemoveTaskDialog } from './RemoveTaskDialog'
import { MealReminderDialog } from './MealReminderDialog'
import { NextActionCard } from './NextActionCard'
import type { TodayTask } from './tasksApi'
import { useAddTask, useLogTask, useRemoveTask, useTodayTasks } from './useTodayTasks'

const SNOOZE_MS = 15 * 60 * 1000

export function TodayPage() {
  const navigate = useNavigate()
  const { pet, pets, isLoading, isOffline } = useActivePet()
  const { data: tasks = [], isLoading: tasksLoading, error: tasksError, refetch } = useTodayTasks(pet?.id)
  const log = useLogTask(pet?.id ?? '')
  const addTask = useAddTask(pet?.id ?? '')
  const removeTask = useRemoveTask(pet?.id ?? '')
  const [addOpen, setAddOpen] = useState(false)
  const [removing, setRemoving] = useState<TodayTask | null>(null)
  const streak = useStreak(pet?.id)
  const { data: vaccines } = useVaccines(pet?.id)
  const { data: visits = [] } = useVisits(pet?.id)
  useSyncNotifications(pet?.id)
  const [mealOpen, setMealOpen] = useState<TodayTask | null>(null)
  const [deferred, setDeferred] = useState<string[]>([])
  const snooze = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (snooze.current) clearTimeout(snooze.current) }, [])

  if (!pet) {
    if (isOffline) return <div className="px-6 pt-10"><EmptyState variant="offline" onAction={() => window.location.reload()} /></div>
    if (isLoading) return <div className="flex flex-1 items-center justify-center"><Pip pose="resting" size={120} /></div>
    if (pets.length === 0) return <div className="px-6 pt-10"><EmptyState variant="no-pets" onAction={() => navigate('/pets/new')} /></div>
    return null
  }

  const open = tasks.filter((t) => !t.log)
  const doneCount = tasks.filter((t) => t.log?.status === 'done').length
  const allDone = tasks.length > 0 && open.length === 0
  const candidates = open.filter((t) => !deferred.includes(t.id))
  const next = nextTask(candidates.length ? candidates : open)
  const handled = tasks.filter((t) => t.log)
  const showTasks = !tasksLoading && tasks.length > 0
  const addButton = (
    <button type="button" onClick={() => setAddOpen(true)} className="min-h-12 rounded-3xl border-[2.5px] border-dashed border-ink bg-white text-[15px] font-semibold">+ Add a task</button>
  )
  const upcomingVisit = nextVisit(visits)
  const hasVaccineDates = !vaccines || vaccines.some((v) => v.last_dose)

  const toggle = (t: TodayTask) => log.mutate({ taskId: t.id, status: t.log?.status === 'done' ? null : 'done' })
  const snoozeMeal = (t: TodayTask) => {
    setMealOpen(null)
    setDeferred((d) => [...d, t.id])
    // ponytail: in-session timer only; a real reminder needs push, which v1 skips
    snooze.current = setTimeout(() => setMealOpen(t), SNOOZE_MS)
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-6 pt-4">
      <TabHeader pet={pet} />

      {tasksLoading ? null : tasksError && tasks.length === 0 ? (
        <EmptyState variant="error" petName={tasksError.message} onAction={() => refetch()} />
      ) : tasks.length === 0 ? (
        <EmptyState variant="no-tasks" petName={pet.name} onAction={() => setAddOpen(true)} />
      ) : (
        <>
          {allDone && <AllDoneCard petName={pet.name} done={doneCount} total={tasks.length} />}
          {next && (
            <NextActionCard
              key={next.id}
              task={next}
              petName={pet.name}
              walkGoalMin={pet.walk_goal_min}
              greeting={greetingFor(new Date().getHours())}
              onMeal={() => setMealOpen(next)}
              onDone={() => log.mutate({ taskId: next.id, status: 'done' })}
              onLater={() => setDeferred((d) => [...d, next.id])}
            />
          )}
          {upcomingVisit && <UpcomingVisitCard visit={upcomingVisit} />}
          <section aria-label="This week" className="flex flex-col gap-2 rounded-[22px] border-[2.5px] border-ink bg-white px-3.5 py-3">
            <button type="button" onClick={() => navigate('/streak')} className="flex w-full items-baseline justify-between text-left">
              <span className="text-base font-semibold">{streak.current} day streak</span>
              <span className="text-[13px] text-brown">{streak.current > 0 ? 'Keep it going!' : 'Start one today'}</span>
            </button>
            <WeekDots week={streak.week} />
          </section>
          {(open.length > 0 || !hasVaccineDates) && <ComingUpList title="Coming up" meta={`${open.length} left`} tasks={open} onToggle={toggle} onRemove={setRemoving} showVaccineNudge={!hasVaccineDates} />}
          <DocumentsCard pet={pet} />
          {handled.length > 0 && <ComingUpList title="Completed" meta={`${doneCount} of ${tasks.length} done`} tasks={handled} onToggle={toggle} onRemove={setRemoving} />}
          {addButton}
          <TodayTips pet={pet} />
        </>
      )}

      {!showTasks && addButton}
      {addOpen && (
        <AddTaskDialog
          open
          onOpenChange={setAddOpen}
          pending={addTask.isPending}
          onSave={(v) => addTask.mutate(v, { onSuccess: () => setAddOpen(false), onError: (e) => toast.error(e.message) })}
        />
      )}

      <RemoveTaskDialog
        task={removing}
        pending={removeTask.isPending}
        onClose={() => setRemoving(null)}
        onConfirm={() => removing && removeTask.mutate(removing.id, { onSuccess: () => setRemoving(null), onError: (e) => toast.error(e.message) })}
      />

      <MealReminderDialog
        task={mealOpen}
        petName={pet.name}
        onDone={() => { if (mealOpen) log.mutate({ taskId: mealOpen.id, status: 'done' }); setMealOpen(null) }}
        onSnooze={() => mealOpen && snoozeMeal(mealOpen)}
        onSkip={() => { if (mealOpen) log.mutate({ taskId: mealOpen.id, status: 'skipped' }); setMealOpen(null) }}
        onClose={() => setMealOpen(null)}
      />
    </div>
  )
}

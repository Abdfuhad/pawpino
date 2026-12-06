import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useLogMood } from '@/features/mood/useLogMood'
import { useNotifications } from '@/features/notifications/useNotifications'
import { PetAvatar } from '@/features/pets/PetAvatar'
import { PetSwitcherSheet } from '@/features/pets/PetSwitcherSheet'
import { useActivePet } from '@/features/pets/usePets'
import { useStreak } from '@/features/streak/useStreak'
import { WeekDots } from '@/features/streak/WeekDots'
import { EmptyState } from '@/shared/components/EmptyState'
import type { Mood } from '@/shared/lib/database.types'
import { cn } from '@/shared/lib/utils'
import { Pip } from '@/shared/pip/Pip'
import { AllDone } from './AllDone'
import { ComingUpList } from './ComingUpList'
import { greetingFor, nextTask } from './greeting'
import { BellIcon, MoodFace } from './icons'
import { MealReminderDialog } from './MealReminderDialog'
import { NextActionCard } from './NextActionCard'
import type { TodayTask } from './tasksApi'
import { useLogTask, useTodayTasks } from './useTodayTasks'

const MOODS: { v: Mood; label: string }[] = [{ v: 'happy', label: 'Happy' }, { v: 'sleepy', label: 'Sleepy' }, { v: 'itchy', label: 'Itchy' }, { v: 'not_great', label: 'Not great' }]
const SNOOZE_MS = 15 * 60 * 1000

export function TodayPage() {
  const navigate = useNavigate()
  const { pet, pets, isLoading } = useActivePet()
  const { data: tasks = [], isLoading: tasksLoading } = useTodayTasks(pet?.id)
  const log = useLogTask(pet?.id ?? '')
  const streak = useStreak(pet?.id)
  const mood = useLogMood(pet?.id)
  const { data: notifications = [] } = useNotifications()
  const [switcher, setSwitcher] = useState(false)
  const [mealOpen, setMealOpen] = useState<TodayTask | null>(null)
  const [deferred, setDeferred] = useState<string[]>([])
  const [moodPick, setMoodPick] = useState<Mood | null>(null)
  const snooze = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (snooze.current) clearTimeout(snooze.current) }, [])

  if (!pet) {
    if (isLoading) return <div className="flex flex-1 items-center justify-center"><Pip pose="resting" size={120} /></div>
    if (pets.length === 0) return <div className="px-6 pt-10"><EmptyState variant="no-pets" onAction={() => navigate('/pets/new')} /></div>
    return null
  }

  const open = tasks.filter((t) => !t.log)
  const doneCount = tasks.filter((t) => t.log?.status === 'done').length
  const allDone = tasks.length > 0 && open.length === 0
  const candidates = open.filter((t) => !deferred.includes(t.id))
  const next = nextTask(candidates.length ? candidates : open)
  const rest = tasks.filter((t) => t.id !== next?.id)
  const unread = notifications.filter((n) => !n.read).length
  const hasVaccineDates = false // Task 13 wires the real check

  const toggle = (t: TodayTask) => log.mutate({ taskId: t.id, status: t.log?.status === 'done' ? 'skipped' : 'done' })
  const pickMood = (m: Mood) => {
    setMoodPick(m)
    if (m === 'not_great') navigate('/mood')
    else mood.mutate({ mood: m })
  }
  const snoozeMeal = (t: TodayTask) => {
    setMealOpen(null)
    setDeferred((d) => [...d, t.id])
    // ponytail: in-session timer only; a real reminder needs push, which v1 skips
    snooze.current = setTimeout(() => setMealOpen(t), SNOOZE_MS)
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-6 pt-4">
      <div className="flex items-center justify-between">
        <button type="button" aria-label={`Switch pet. ${pet.name} is selected.`} onClick={() => setSwitcher(true)} className="flex min-h-11 items-center gap-2 rounded-full border-[2.5px] border-ink bg-white py-1 pl-1 pr-3 text-base font-semibold">
          <PetAvatar pet={pet} size={32} className="rounded-full" />
          {pet.name}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        <button type="button" aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'} onClick={() => navigate('/notifications')} className="relative flex size-11 items-center justify-center rounded-full border-[2.5px] border-ink bg-white">
          <BellIcon />
          {unread > 0 && <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full border-2 border-ink bg-yellow" />}
        </button>
      </div>

      {tasksLoading ? null : tasks.length === 0 ? (
        <EmptyState variant="no-tasks" petName={pet.name} onAction={() => navigate(`/pets/${pet.id}/edit`)} />
      ) : allDone ? (
        <AllDone tasks={tasks} petName={pet.name} />
      ) : (
        <>
          {next && (
            <NextActionCard
              task={next}
              petName={pet.name}
              walkGoalMin={pet.walk_goal_min}
              greeting={greetingFor(new Date().getHours())}
              onMeal={() => setMealOpen(next)}
              onLater={() => setDeferred((d) => [...d, next.id])}
            />
          )}
          <section aria-label="This week" className="flex flex-col gap-2 rounded-[22px] border-[2.5px] border-ink bg-white px-3.5 py-3">
            <button type="button" onClick={() => navigate('/streak')} className="flex w-full items-baseline justify-between text-left">
              <span className="text-base font-semibold">{streak.current} day streak</span>
              <span className="text-[13px] text-brown">{streak.current > 0 ? 'Keep it going!' : 'Start one today'}</span>
            </button>
            <WeekDots week={streak.week} />
          </section>
          <section aria-label="Mood check-in" className="flex flex-col gap-2">
            <span className="text-base font-semibold">How's {pet.name} feeling?</span>
            <div className="grid grid-cols-4 gap-2" role="radiogroup">
              {MOODS.map((m) => (
                <button
                  key={m.v}
                  type="button"
                  role="radio"
                  aria-checked={moodPick === m.v}
                  onClick={() => pickMood(m.v)}
                  className={cn('flex min-h-17 flex-col items-center justify-center gap-0.5 rounded-[18px] border-[2.5px] border-ink px-0 py-1 text-xs font-semibold', moodPick === m.v ? 'bg-yellow shadow-[0_3px_0_#111]' : 'bg-white')}
                >
                  <MoodFace mood={m.v} />{m.label}
                </button>
              ))}
            </div>
          </section>
          <ComingUpList tasks={rest} doneCount={doneCount} total={tasks.length} onToggle={toggle} showVaccineNudge={!hasVaccineDates} />
        </>
      )}

      <PetSwitcherSheet open={switcher} onOpenChange={setSwitcher} />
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

import { useState } from 'react'
import { BigButton } from '@/shared/components/BigButton'
import { Field } from '@/shared/components/Field'
import type { TaskFrequency, TaskKind } from '@/shared/lib/database.types'
import { toLocalDate } from '@/shared/lib/dates'
import { cn } from '@/shared/lib/utils'
import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/dialog'
import type { NewTask } from './tasksApi'

const KINDS: { v: TaskKind; label: string }[] = [{ v: 'meal', label: 'Meal' }, { v: 'walk', label: 'Walk' }, { v: 'medicine', label: 'Medicine' }, { v: 'custom', label: 'Other' }]
type Keyword = { title: string; time?: string }
// Quick picks per kind; picking one fills the name (and a usual time). The name stays editable.
const KEYWORDS: Record<TaskKind, Keyword[]> = {
  meal: [{ title: 'Breakfast', time: '08:00' }, { title: 'Lunch', time: '13:00' }, { title: 'Dinner', time: '19:00' }],
  walk: [{ title: 'Morning walk', time: '07:00' }, { title: 'Evening walk', time: '18:00' }],
  medicine: [],
  custom: [{ title: 'Playtime' }, { title: 'Bath' }, { title: 'Grooming' }, { title: 'Training' }],
}
const DEFAULT_TIME: Record<TaskKind, string> = { meal: '08:00', walk: '07:00', medicine: '09:00', custom: '12:00' }
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function Chip({ on, onClick, children, multi = false }: { on: boolean; onClick: () => void; children: string; multi?: boolean }) {
  return (
    <button type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={on} onClick={onClick}
      className={cn('min-h-11 rounded-2xl border-[2.5px] border-ink px-2 text-[13px] font-semibold', on ? 'bg-yellow' : 'bg-white')}>{children}</button>
  )
}

type Props = { open: boolean; onOpenChange: (o: boolean) => void; onSave: (v: NewTask) => void; pending?: boolean }

export function AddTaskDialog({ open, onOpenChange, onSave, pending }: Props) {
  const [kind, setKind] = useState<TaskKind>('meal')
  const [title, setTitle] = useState('')
  const [time, setTime] = useState(DEFAULT_TIME.meal)
  const [frequency, setFrequency] = useState<TaskFrequency>('daily')
  const [weekday, setWeekday] = useState(new Date().getDay())
  const [onDate, setOnDate] = useState(toLocalDate())
  const [days, setDays] = useState<number[]>([new Date().getDay()])

  const [listOpen, setListOpen] = useState(false)
  const typed = title.trim().toLowerCase()
  const suggestions = KEYWORDS[kind].filter((k) => k.title.toLowerCase().includes(typed) && k.title.toLowerCase() !== typed)

  const pickKind = (k: TaskKind) => { setKind(k); setTitle(''); setTime(DEFAULT_TIME[k]) }
  const pickKeyword = (k: Keyword) => { setTitle(k.title); if (k.time) setTime(k.time) }
  const repeats = frequency
  const toggleDay = (i: number) => setDays((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i].sort()))
  const repeat = repeats === 'weekly' ? { frequency: 'weekly' as const, weekday } : repeats === 'custom' ? { frequency: 'custom' as const, weekdays: days }
    : repeats === 'once' ? { frequency: 'once' as const, onDate } : {}
  const submit = () => onSave({ title, kind, time, ...repeat })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] w-[342px] gap-3 overflow-y-auto rounded-[28px] border-[2.5px] border-ink bg-cream p-5 font-display text-ink">
        <DialogTitle className="text-[22px] font-semibold">Add a task</DialogTitle>
        <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Kind">
          {KINDS.map((k) => <Chip key={k.v} on={kind === k.v} onClick={() => pickKind(k.v)}>{k.label}</Chip>)}
        </div>
        <div className="relative">
          <Field
            label="What?"
            placeholder={kind === 'medicine' ? 'e.g. Flea tablet' : 'Search or type a name'}
            value={title}
            autoComplete="off"
            onChange={(e) => { setTitle(e.target.value); setListOpen(true) }}
            onFocus={() => setListOpen(true)}
            onBlur={() => setListOpen(false)}
          />
          {listOpen && suggestions.length > 0 && (
            <ul role="listbox" aria-label="Suggestions" className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-2xl border-[2.5px] border-ink bg-white shadow-[0_4px_0_#111]">
              {suggestions.map((k) => (
                <li key={k.title} role="option" aria-selected={title === k.title}
                  // mousedown, not click: the input's blur would close the list before a click lands
                  onMouseDown={(e) => { e.preventDefault(); pickKeyword(k); setListOpen(false) }}
                  className="flex min-h-11 cursor-pointer items-center justify-between px-3.5 text-[15px] font-semibold hover:bg-yellow/40">
                  {k.title}{k.time && <span className="text-[13px] font-normal text-brown">{k.time}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <Field label="When" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Repeat">
              <Chip on={frequency === 'daily'} onClick={() => setFrequency('daily')}>Daily</Chip>
              <Chip on={frequency === 'weekly'} onClick={() => setFrequency('weekly')}>Weekly</Chip>
              <Chip on={frequency === 'custom'} onClick={() => setFrequency('custom')}>Custom</Chip>
              <Chip on={frequency === 'once'} onClick={() => setFrequency('once')}>Once</Chip>
            </div>
            {frequency === 'weekly' && (
              <div className="grid grid-cols-7 gap-1" role="radiogroup" aria-label="Day of the week">
                {WEEKDAYS.map((d, i) => <Chip key={d} on={weekday === i} onClick={() => setWeekday(i)}>{d.slice(0, 2)}</Chip>)}
              </div>
            )}
            {frequency === 'once' && <Field label="Date" type="date" min={toLocalDate()} value={onDate} onChange={(e) => setOnDate(e.target.value)} />}
            {frequency === 'custom' && (
              <div className="grid grid-cols-7 gap-1" role="group" aria-label="Days of the week">
                {WEEKDAYS.map((d, i) => <Chip key={d} multi on={days.includes(i)} onClick={() => toggleDay(i)}>{d.slice(0, 2)}</Chip>)}
              </div>
            )}
        <BigButton disabled={!title.trim() || !time || pending || (repeats === 'custom' && days.length === 0) || (repeats === 'once' && !onDate)} onClick={submit}>Add task</BigButton>
      </DialogContent>
    </Dialog>
  )
}

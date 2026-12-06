import type { NotificationRow } from '@/shared/lib/database.types'
import { PageHeader } from '@/shared/layout/PageHeader'
import { Pip } from '@/shared/pip/Pip'
import { useMarkAllRead, useNotifications } from './useNotifications'

export function NotificationsPage() {
  const { data: all = [] } = useNotifications()
  const markAll = useMarkAllRead()
  const fresh = all.filter((n) => !n.read)
  const earlier = all.filter((n) => n.read)

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Notifications" back />
      <div className="flex flex-1 flex-col gap-5 px-6 pb-7 pt-1">
        <p className="text-[15px] text-brown">Reminders and news</p>
        {all.length === 0 && <div className="flex flex-col items-center gap-3 py-10 text-center"><Pip pose="resting" size={110} /><p className="text-brown">All quiet. Pip will nudge you here.</p></div>}
        <Group title="New" items={fresh} />
        <Group title="Earlier" items={earlier} />
        <div className="flex-1" />
        {fresh.length > 0 && (
          <button type="button" onClick={() => markAll.mutate()} className="min-h-12 rounded-3xl border-[2.5px] border-ink bg-white text-[15px] font-semibold">Mark all as read</button>
        )}
      </div>
    </div>
  )
}

function Group({ title, items }: { title: string; items: NotificationRow[] }) {
  if (items.length === 0) return null
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-brown">{title}</h2>
      {items.map((n) => (
        <div key={n.id} className={`flex items-start gap-3 rounded-[18px] border-[2.5px] border-ink px-3.5 py-3 ${n.read ? 'bg-white' : 'bg-paleyellow'}`}>
          {!n.read && <span className="mt-2 size-2.5 flex-none rounded-full border-2 border-ink bg-yellow" aria-hidden="true" />}
          <div className="flex flex-col">
            <span className="text-[15px] font-semibold">{n.title}</span>
            {n.body && <span className="text-[13px] text-brown">{n.body}</span>}
          </div>
        </div>
      ))}
    </section>
  )
}

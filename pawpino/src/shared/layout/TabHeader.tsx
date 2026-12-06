import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useNotifications } from '@/features/notifications/useNotifications'
import { PetAvatar } from '@/features/pets/PetAvatar'
import { PetSwitcherSheet } from '@/features/pets/PetSwitcherSheet'
import type { Pet } from '@/features/pets/petsApi'
import { BellIcon } from '@/features/today/icons'

/** Pet-switcher pill on the left, notification bell on the right. Top of every tab. */
export function TabHeader({ pet }: { pet: Pet }) {
  const navigate = useNavigate()
  const { data: notifications = [] } = useNotifications()
  const [switcher, setSwitcher] = useState(false)
  const unread = notifications.filter((n) => !n.read).length
  return (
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
      <PetSwitcherSheet open={switcher} onOpenChange={setSwitcher} />
    </div>
  )
}

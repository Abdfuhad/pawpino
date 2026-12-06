import { Outlet } from 'react-router'
import { OfflineBanner } from '@/shared/components/OfflineBanner'
import { PhoneShell } from '@/shared/layout/PhoneShell'

/** Pages without the tab bar: walk, mood, streak, detail screens. */
export function FullScreen() {
  return (
    <PhoneShell>
      <OfflineBanner />
      <Outlet />
    </PhoneShell>
  )
}

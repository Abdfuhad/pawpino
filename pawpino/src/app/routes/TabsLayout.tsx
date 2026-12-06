import { AnimatePresence, motion } from 'motion/react'
import { Outlet, useLocation } from 'react-router'
import { OfflineBanner } from '@/shared/components/OfflineBanner'
import { PhoneShell } from '@/shared/layout/PhoneShell'
import { TabBar } from '@/shared/layout/TabBar'

export function TabsLayout() {
  const { pathname } = useLocation()
  return (
    <PhoneShell>
      <OfflineBanner />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={pathname}
          className="flex flex-1 flex-col"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15 }}
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <TabBar />
    </PhoneShell>
  )
}

import { NavLink } from 'react-router'
import { cn } from '@/shared/lib/utils'

const ICON = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: '#111', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

const TABS = [
  { to: '/today', label: 'Today', d: 'M4 11l8-7 8 7v9H4z' },
  { to: '/health', label: 'Health', d: 'M12 20s-7-4.4-7-10a4 4 0 017-2.4A4 4 0 0119 10c0 5.6-7 10-7 10z' },
  { to: '/tips', label: 'Tips', d: 'M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9V16h7v-2.1A6 6 0 0012 3z' },
  { to: '/profile', label: 'Profile', d: 'M4 20c1-4 4-6 8-6s7 2 8 6M12 4a4 4 0 100 8 4 4 0 000-8z' },
]

export function TabBar() {
  return (
    <nav aria-label="Main" className="sticky bottom-0 grid grid-cols-4 gap-1 border-t-[2.5px] border-ink bg-white px-3 pb-6 pt-2">
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          className={({ isActive }) =>
            cn('flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-card text-xs', 'border-2', isActive ? 'border-ink bg-yellow font-semibold shadow-[0_3px_0_#111]' : 'border-transparent font-medium')
          }
        >
          <svg {...ICON}><path d={t.d} /></svg>
          {t.label}
        </NavLink>
      ))}
    </nav>
  )
}

import { NavLink } from 'react-router'
import { cn } from '@/shared/lib/utils'

const ICON = { width: 22, height: 22, viewBox: '0 0 24 24', fill: '#111', 'aria-hidden': true } as const

const TABS = [
  { to: '/today', label: 'Today', d: 'M12 2.8l9.5 7.9V21h-6.6v-6.2H9.1V21H2.5V10.7z' },
  { to: '/health', label: 'Health', d: 'M12 21s-8.5-5.2-8.5-11.2A4.8 4.8 0 0112 7.1a4.8 4.8 0 018.5 2.7C20.5 15.8 12 21 12 21z' },
  { to: '/tips', label: 'Tips', d: 'M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2zM9 19h6v1.5a1.5 1.5 0 01-1.5 1.5h-3A1.5 1.5 0 019 20.5z' },
  { to: '/profile', label: 'Profile', d: 'M12 3.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM3.5 21c0-4.4 3.8-7 8.5-7s8.5 2.6 8.5 7z' },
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

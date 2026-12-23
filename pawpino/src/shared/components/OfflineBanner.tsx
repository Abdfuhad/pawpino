import { useEffect, useState } from 'react'

export function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

export function OfflineBanner() {
  const online = useOnline()
  if (online) return null
  return (
    <div role="status" className="mx-6 mt-3 rounded-card border-[2.5px] border-ink bg-sky px-4 py-2 text-sm">
      <span className="font-semibold">You're offline</span>
      <span className="text-brown"> — we'll keep your changes safe and sync them when you're back online.</span>
    </div>
  )
}

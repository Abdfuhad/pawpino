import { useEffect, useRef, useState } from 'react'

const GOOD_FIX_M = 30

function haversine(a: GeolocationCoordinates, b: GeolocationCoordinates): number {
  const R = 6_371_000
  const toRad = (x: number) => (x * Math.PI) / 180
  const dLat = toRad(b.latitude - a.latitude)
  const dLon = toRad(b.longitude - a.longitude)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** Metres walked from GPS fixes with accuracy ≤ 30 m; null when geolocation is unavailable or refused. */
export function useDistance(active: boolean): number | null {
  const [metres, setMetres] = useState<number | null>(typeof navigator !== 'undefined' && 'geolocation' in navigator ? 0 : null)
  const last = useRef<GeolocationCoordinates | null>(null)
  useEffect(() => {
    if (!active || !('geolocation' in navigator)) return
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        if (pos.coords.accuracy > GOOD_FIX_M) return
        if (last.current) setMetres((m) => (m ?? 0) + haversine(last.current!, pos.coords))
        last.current = pos.coords
      },
      () => setMetres(null),
      { enableHighAccuracy: true, maximumAge: 5000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [active])
  return metres
}

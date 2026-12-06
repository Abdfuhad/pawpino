const s = { fill: 'none', stroke: '#111', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export function BowlIcon({ size = 22 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s}><path d="M4 12h16a8 8 0 01-16 0z" /><path d="M8 8a4 4 0 018 0" /></svg>
}
export function WalkIcon({ size = 22, stroke = '#111' }: { size?: number; stroke?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s} stroke={stroke}><circle cx="13" cy="4" r="1.6" /><path d="M9 21l2-6 3 2v4M7 12l3-3 3 1 2 3M16 11l2 2" /></svg>
}
export function PillIcon({ size = 22 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s}><rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)" /><path d="M9 9l6 6" /></svg>
}
export function SyringeIcon({ size = 22 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s}><path d="M4 20l4-4M7 17l9-9 3 3-9 9zM14 6l4 4M17 3l4 4" /></svg>
}
export function ChevronRight() {
  return <svg width="22" height="22" viewBox="0 0 24 24" {...s} strokeWidth={2.5} aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
}
export function BellIcon({ size = 24 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s}><path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0" /></svg>
}
export function TaskIcon({ kind, size = 22 }: { kind: string; size?: number }) {
  if (kind === 'walk') return <WalkIcon size={size} />
  if (kind === 'medicine') return <PillIcon size={size} />
  return <BowlIcon size={size} />
}

/** Four little faces for the mood row. */
export function MoodFace({ mood }: { mood: 'happy' | 'sleepy' | 'itchy' | 'not_great' }) {
  const eyes = { happy: 'M9 10h.01M15 10h.01', sleepy: 'M8 10h2M14 10h2', itchy: 'M9 10h.01M15 10h.01', not_great: 'M9 10h.01M15 10h.01' }[mood]
  const mouth = { happy: 'M8 14q4 4 8 0', sleepy: 'M10 15h4', itchy: 'M9 15q3-2 6 0', not_great: 'M8 16q4-4 8 0' }[mood]
  const bg = { happy: '#D9F2E3', sleepy: '#E9E1FF', itchy: '#FFF0B8', not_great: '#FFD6D0' }[mood]
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill={bg} stroke="#111" strokeWidth="2" />
      <path d={eyes} stroke="#111" strokeWidth="2.4" strokeLinecap="round" />
      <path d={mouth} fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round" />
      {mood === 'itchy' && <path d="M17 5l2-2M19 7l2-1" stroke="#111" strokeWidth="1.6" strokeLinecap="round" />}
    </svg>
  )
}

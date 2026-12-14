import { usePipSpecies } from '@/shared/pip/species'

const s = { fill: 'none', stroke: '#111', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export function BowlIcon({ size = 22, species = 'dog' }: { size?: number; species?: 'dog' | 'cat' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...s}>
      <path d="M4 13h16a8 8 0 01-16 0z" />
      {species === 'cat' ? <path d="M7.5 8q3-3.5 7 0q-4 3.5-7 0zM14.5 8l3-2.2v4.4z" /> : <path d="M8.5 8.5h7M7.5 7.2a1.3 1.3 0 100 2.6M16.5 7.2a1.3 1.3 0 110 2.6" />}
    </svg>
  )
}
export function PawIcon({ size = 22, stroke = '#111' }: { size?: number; stroke?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s} stroke={stroke}><circle cx="6.5" cy="11" r="1.8" /><circle cx="10.5" cy="6.5" r="1.8" /><circle cx="15.5" cy="6.5" r="1.8" /><circle cx="19" cy="11" r="1.8" /><path d="M7 18c0-3 3-5.5 5.5-5.5S18 15 18 18s-2 2.5-5.5 2.5S7 21 7 18z" /></svg>
}
/** A walk is a paw print. */
export const WalkIcon = PawIcon
export function BathIcon({ size = 22 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s}><path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z" /><path d="M9 14.5a3 3 0 003 3" /></svg>
}
export function BallIcon({ size = 22 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="8.5" /><path d="M5 7.5q7 4.5 0 9M19 7.5q-7 4.5 0 9" /></svg>
}
export function StarIcon({ size = 22 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s}><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
}
export function BrushIcon({ size = 22 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s}><rect x="4" y="7" width="16" height="5" rx="2" /><path d="M7 12v6M10.5 12v6M14 12v6M17 12v6" /></svg>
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
/** Which icon a task gets: by kind, then by keywords in the title. */
export function taskIconKey(kind: string, title = ''): 'walk' | 'meal' | 'pill' | 'bath' | 'groom' | 'play' | 'train' | 'paw' {
  if (kind === 'walk') return 'walk'
  if (kind === 'meal') return 'meal'
  if (kind === 'medicine') return 'pill'
  const t = title.toLowerCase()
  if (/bath|wash|shower/.test(t)) return 'bath'
  if (/groom|brush|comb|nail/.test(t)) return 'groom'
  if (/play|ball|fetch|toy/.test(t)) return 'play'
  if (/train|learn|trick|sit/.test(t)) return 'train'
  return 'paw'
}

export function TaskIcon({ kind, title, size = 22 }: { kind: string; title?: string; size?: number }) {
  const species = usePipSpecies()
  switch (taskIconKey(kind, title)) {
    case 'walk': return <WalkIcon size={size} />
    case 'meal': return <BowlIcon size={size} species={species === 'cat' ? 'cat' : 'dog'} />
    case 'pill': return <PillIcon size={size} />
    case 'bath': return <BathIcon size={size} />
    case 'groom': return <BrushIcon size={size} />
    case 'play': return <BallIcon size={size} />
    case 'train': return <StarIcon size={size} />
    default: return <PawIcon size={size} />
  }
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

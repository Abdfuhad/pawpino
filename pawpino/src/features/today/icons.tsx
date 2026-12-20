import { usePipSpecies } from '@/shared/pip/species'

const s = { fill: 'none', stroke: '#111', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
// Solid glyphs (filled, no outline), same look as a classic pet-shop icon set. `stroke` prop sets the fill colour.
const solid = (size: number, fill: string) => ({ width: size, height: size, viewBox: '0 0 24 24', fill, 'aria-hidden': true }) as const

export function BowlIcon({ size = 22, species = 'dog', color = '#111' }: { size?: number; species?: 'dog' | 'cat'; color?: string }) {
  return (
    <svg {...solid(size, color)}>
      <path d="M3 13h18l-1.7 5.4a2 2 0 01-1.9 1.4H6.6a2 2 0 01-1.9-1.4z" />
      {species === 'cat'
        ? <path d="M6.5 8.6c1.6-2.6 6.2-2.6 8.2 0-2 2.6-6.6 2.6-8.2 0zM14.2 8.6l3.6-2.4v4.8z" />
        : <><circle cx="8" cy="9.6" r="2" /><circle cx="12" cy="8" r="2.2" /><circle cx="16" cy="9.6" r="2" /></>}
    </svg>
  )
}
export function PawIcon({ size = 22, stroke = '#111', color = stroke }: { size?: number; stroke?: string; color?: string }) {
  return (
    <svg {...solid(size, color)}>
      <ellipse cx="4.8" cy="11.2" rx="2" ry="2.6" transform="rotate(-18 4.8 11.2)" /><ellipse cx="9.2" cy="5.8" rx="2.1" ry="2.8" /><ellipse cx="14.8" cy="5.8" rx="2.1" ry="2.8" /><ellipse cx="19.2" cy="11.2" rx="2" ry="2.6" transform="rotate(18 19.2 11.2)" />
      <path d="M12 11c-3.2 0-6.2 3.3-6.2 6.3 0 2.1 1.7 2.9 3.3 2.9 1 0 1.8-.5 2.9-.5s1.9.5 2.9.5c1.6 0 3.3-.8 3.3-2.9C18.2 14.3 15.2 11 12 11z" />
    </svg>
  )
}
/** A walk is a dog mid-stride. */
export function WalkIcon({ size = 22, stroke = '#111', color = stroke }: { size?: number; stroke?: string; color?: string }) {
  return (
    <svg {...solid(size, color)}>
      <rect x="5.2" y="8.6" width="11.6" height="5.4" rx="2.7" /><circle cx="17.6" cy="7.4" r="2.7" />
      <path d="M19 6.6h2.6c.8 0 1.2.7.9 1.4l-.3.7a1.6 1.6 0 01-1.4.9H19z" /><path d="M15.6 4.4l1.6.6-.9 3.2-1.4-.6z" />
      <g stroke={color} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15.2 13l2.6 6.5M13.4 13.2l-.8 6.3M7.6 13l-3 6.5M9.4 13.4l1 6.1" />
        <path strokeWidth="1.8" d="M5.8 9.4C4.2 8.4 3.2 7 3 5" />
      </g>
    </svg>
  )
}
export function BathIcon({ size = 22, color = '#111' }: { size?: number; color?: string }) {
  return <svg {...solid(size, color)}><path fillRule="evenodd" d="M12 2.5s6.5 6.6 6.5 11.5a6.5 6.5 0 01-13 0C5.5 9.1 12 2.5 12 2.5zM8.4 14.2a3.6 3.6 0 003.6 3.6v-1.7a1.9 1.9 0 01-1.9-1.9z" /></svg>
}
export function BallIcon({ size = 22, color = '#111' }: { size?: number; color?: string }) {
  return <svg {...solid(size, color)}><path fillRule="evenodd" d="M12 2a10 10 0 100 20 10 10 0 000-20zM4.6 6.4c4.6 2.8 4.6 8.4 0 11.2l-.9-1.2c3.6-2.3 3.6-6.5 0-8.8zM19.4 6.4c-4.6 2.8-4.6 8.4 0 11.2l.9-1.2c-3.6-2.3-3.6-6.5 0-8.8z" /></svg>
}
export function StarIcon({ size = 22, color = '#111' }: { size?: number; color?: string }) {
  return <svg {...solid(size, color)}><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" /></svg>
}
export function BoneIcon({ size = 22, color = '#111' }: { size?: number; color?: string }) {
  return <svg {...solid(size, color)}><g transform="rotate(-45 12 12)"><rect x="5.5" y="9.4" width="13" height="5.2" /><circle cx="5.2" cy="9.6" r="2.5" /><circle cx="5.2" cy="14.4" r="2.5" /><circle cx="18.8" cy="9.6" r="2.5" /><circle cx="18.8" cy="14.4" r="2.5" /></g></svg>
}
/** Scissors and comb, for grooming. */
export function GroomIcon({ size = 22, color = '#111' }: { size?: number; color?: string }) {
  return (
    <svg {...solid(size, color)}>
      <rect x="8.15" y="2" width="1.7" height="16" rx=".85" transform="rotate(-16 9 10)" /><rect x="8.15" y="2" width="1.7" height="16" rx=".85" transform="rotate(16 9 10)" />
      <path fillRule="evenodd" d="M6.3 16.6a2.8 2.8 0 100 5.6 2.8 2.8 0 000-5.6zm0 1.5a1.3 1.3 0 110 2.6 1.3 1.3 0 010-2.6zM11.7 16.6a2.8 2.8 0 100 5.6 2.8 2.8 0 000-5.6zm0 1.5a1.3 1.3 0 110 2.6 1.3 1.3 0 010-2.6z" />
      <rect x="14.5" y="3.5" width="7.5" height="3" rx="1" /><rect x="15" y="7.2" width="1.2" height="9.5" rx=".6" /><rect x="17" y="7.2" width="1.2" height="9.5" rx=".6" /><rect x="19" y="7.2" width="1.2" height="9.5" rx=".6" /><rect x="21" y="7.2" width="1" height="9.5" rx=".5" />
    </svg>
  )
}
/** Medicine bottle with a paw on the label. */
export function PillIcon({ size = 22, color = '#111' }: { size?: number; color?: string }) {
  return (
    <svg {...solid(size, color)}>
      <rect x="7.5" y="2" width="9" height="3.6" rx="1.2" />
      <path fillRule="evenodd" d="M8.5 6.6h7a2 2 0 012 2V20a2 2 0 01-2 2h-7a2 2 0 01-2-2V8.6a2 2 0 012-2zM12 14.2c-1.6 0-3 1.5-3 3 0 1 .8 1.4 1.6 1.4.5 0 .9-.3 1.4-.3s.9.3 1.4.3c.8 0 1.6-.4 1.6-1.4 0-1.5-1.4-3-3-3zM9.2 12.6a.9 1.2 0 100 2.4.9 1.2 0 000-2.4zM11.1 10.9a.9 1.2 0 100 2.4.9 1.2 0 000-2.4zM12.9 10.9a.9 1.2 0 100 2.4.9 1.2 0 000-2.4zM14.8 12.6a.9 1.2 0 100 2.4.9 1.2 0 000-2.4z" />
    </svg>
  )
}
export function SyringeIcon({ size = 22, color = '#111' }: { size?: number; color?: string }) {
  return <svg {...solid(size, color)}><g transform="rotate(45 12 12)"><rect x="8" y="6" width="8" height="11" rx="1.6" /><rect x="5.5" y="2.6" width="13" height="2.2" rx="1.1" /><rect x="10.9" y="4.6" width="2.2" height="2" /><rect x="11.2" y="17" width="1.6" height="5.2" /></g></svg>
}
export function ChevronRight() {
  return <svg width="22" height="22" viewBox="0 0 24 24" {...s} strokeWidth={2.5} aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
}
export function BellIcon({ size = 24, color = '#111' }: { size?: number; color?: string }) {
  return <svg {...solid(size, color)}><path d="M12 2.5A6.5 6.5 0 005.5 9v4.2l-2 3.3V18h17v-1.5l-2-3.3V9A6.5 6.5 0 0012 2.5zM9.5 19.5a2.5 2.5 0 005 0z" /></svg>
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

export function TaskIcon({ kind, title, size = 22, color = '#111' }: { kind: string; title?: string; size?: number; color?: string }) {
  const species = usePipSpecies()
  switch (taskIconKey(kind, title)) {
    case 'walk': return <WalkIcon size={size} color={color} />
    case 'meal': return <BowlIcon size={size} color={color} species={species === 'cat' ? 'cat' : 'dog'} />
    case 'pill': return <PillIcon size={size} color={color} />
    case 'bath': return <BathIcon size={size} color={color} />
    case 'groom': return <GroomIcon size={size} color={color} />
    case 'play': return <BallIcon size={size} color={color} />
    case 'train': return <StarIcon size={size} color={color} />
    default: return <BoneIcon size={size} color={color} />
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

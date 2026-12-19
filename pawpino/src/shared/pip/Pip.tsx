import { createContext, useContext } from 'react'
import './pip.css'
import { usePipSpecies, type PipSpecies } from './species'

const SpeciesContext = createContext<PipSpecies>('dog')
const FUR: Record<PipSpecies, string> = { dog: '#E0A93B', cat: '#B9C2CF', rabbit: '#D8CCBE', hamster: '#E3A857', guinea: '#C98B5A', parrot: '#5FC48A', other: '#8FC9B8' }

export type PipPose = 'hello' | 'yum' | 'walk' | 'resting' | 'done' | 'ding'

const LABELS: Record<PipPose, string> = {
  hello: 'Pip waving hello',
  yum: 'Pip eating from a bowl',
  walk: 'Pip out for a walk on a lead',
  resting: 'Pip fast asleep',
  done: 'Pip celebrating in a party hat',
  ding: 'Pip with a ringing bell',
}

type Eyes = 'open' | 'happy' | 'sleepy'
type Mouth = 'smile' | 'grin' | 'open' | 'small'

const MUZZLE: Record<PipSpecies, [number, number]> = { dog: [24, 18], cat: [20, 14], rabbit: [18, 13], hamster: [32, 20], guinea: [22, 16], parrot: [20, 14], other: [22, 16] }
const INK = '#3B2A20'

function Ears({ kind }: { kind: PipSpecies }) {
  switch (kind) {
    case 'cat':
      return (
        <>
          <polygon points="38,56 40,12 74,34" fill="currentColor" />
          <polygon points="122,56 120,12 86,34" fill="currentColor" />
          <polygon points="45,46 46,24 62,36" fill="#FF8F7A" />
          <polygon points="115,46 114,24 98,36" fill="#FF8F7A" />
        </>
      )
    case 'rabbit':
      return (
        <>
          <ellipse cx="58" cy="24" rx="12" ry="36" fill="currentColor" transform="rotate(-8 58 24)" />
          <ellipse cx="102" cy="24" rx="12" ry="36" fill="currentColor" transform="rotate(8 102 24)" />
          <ellipse cx="58" cy="26" rx="6" ry="25" fill="#FF8F7A" transform="rotate(-8 58 26)" />
          <ellipse cx="102" cy="26" rx="6" ry="25" fill="#FF8F7A" transform="rotate(8 102 26)" />
        </>
      )
    case 'hamster':
      return (
        <>
          <circle cx="44" cy="34" r="14" fill="currentColor" /><circle cx="116" cy="34" r="14" fill="currentColor" />
          <circle cx="44" cy="35" r="8" fill="#FF8F7A" /><circle cx="116" cy="35" r="8" fill="#FF8F7A" />
        </>
      )
    case 'guinea':
      return (
        <>
          <ellipse cx="40" cy="50" rx="16" ry="12" fill="currentColor" transform="rotate(-28 40 50)" />
          <ellipse cx="120" cy="50" rx="16" ry="12" fill="currentColor" transform="rotate(28 120 50)" />
          <ellipse cx="41" cy="51" rx="9" ry="6" fill="#FF8F7A" transform="rotate(-28 41 51)" />
          <ellipse cx="119" cy="51" rx="9" ry="6" fill="#FF8F7A" transform="rotate(28 119 51)" />
        </>
      )
    case 'other':
      return (
        <>
          <circle cx="46" cy="36" r="13" fill="currentColor" /><circle cx="114" cy="36" r="13" fill="currentColor" />
          <circle cx="46" cy="37" r="7" fill="#FF8F7A" /><circle cx="114" cy="37" r="7" fill="#FF8F7A" />
        </>
      )
    case 'parrot':
      return (
        <>
          <ellipse cx="80" cy="20" rx="8" ry="20" fill="#E8534A" />
          <ellipse cx="64" cy="26" rx="7" ry="18" fill="#FFC531" transform="rotate(-28 64 26)" />
          <ellipse cx="96" cy="26" rx="7" ry="18" fill="#6AB0FF" transform="rotate(28 96 26)" />
        </>
      )
    default:
      return (
        <>
          <ellipse cx="38" cy="66" rx="15" ry="28" fill="#C97A2B" transform="rotate(16 38 66)" />
          <ellipse cx="122" cy="66" rx="15" ry="28" fill="#C97A2B" transform="rotate(-16 122 66)" />
        </>
      )
  }
}

const whiskers = (len: number) => <path d={`M48 84l-${len} -4M48 90l-${len} 4M112 84l${len} -4M112 90l${len} 4`} stroke={INK} strokeWidth="2" strokeLinecap="round" />

function Nose({ kind }: { kind: PipSpecies }) {
  switch (kind) {
    case 'cat':
      return (
        <>
          <path d="M74 77h12l-6 7z" fill="#FF8F7A" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          {whiskers(20)}
          <path d="M60 36l4 10M80 30v12M100 36l-4 10" stroke="#7A8594" strokeWidth="3" strokeLinecap="round" />
        </>
      )
    case 'rabbit':
      return (
        <>
          <path d="M75 76h10l-5 7z" fill="#FF8F7A" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="76" y="92" width="8" height="8" rx="2" fill="#fff" stroke={INK} strokeWidth="1.6" />
          {whiskers(18)}
        </>
      )
    case 'hamster':
      return <><ellipse cx="80" cy="78" rx="5" ry="3.6" fill="#FF8F7A" stroke={INK} strokeWidth="1.4" />{whiskers(16)}</>
    case 'guinea':
      return <><ellipse cx="80" cy="78" rx="6.5" ry="4.5" fill={INK} />{whiskers(12)}</>
    case 'other':
      return <ellipse cx="80" cy="78" rx="6" ry="4.2" fill={INK} />
    case 'parrot':
      return (
        <>
          <path d="M66 74q14-10 28 0q-4 20-14 22q-10-2-14-22z" fill="#FFC531" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M70 86q10 4 20 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )
    default:
      return <ellipse cx="80" cy="79" rx="8" ry="5.5" fill={INK} />
  }
}

/** Shared head + body. Coordinates are from the artboards (Poses.dc.html). */
function Body({ eyes, mouth, body = true, feet = 'even' }: { eyes: Eyes; mouth: Mouth; body?: boolean; feet?: 'even' | 'stride' | 'none' }) {
  const kind = useContext(SpeciesContext)
  const cat = kind === 'cat'
  return (
    <>
      {cat && body && <path d="M116 124q32-4 28-40" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />}
      {body && (
        <>
          <ellipse cx="80" cy="118" rx="40" ry="32" fill="currentColor" />
          <path d="M50 108q30 18 60 0l-30 34z" fill="#E8534A" />
        </>
      )}
      <Ears kind={kind} />
      <circle cx="80" cy="70" r="44" fill="currentColor" />
      <ellipse cx="80" cy="88" rx={MUZZLE[kind][0]} ry={MUZZLE[kind][1]} fill="#FFF1DC" />
      <Nose kind={kind} />
      {eyes === 'open' && (
        <>
          <circle cx="63" cy="66" r="5.5" fill="#3B2A20" />
          <circle cx="97" cy="66" r="5.5" fill="#3B2A20" />
          <circle cx="64.8" cy="64.2" r="1.8" fill="#fff" />
          <circle cx="98.8" cy="64.2" r="1.8" fill="#fff" />
        </>
      )}
      {eyes === 'happy' && (
        <path d="M57 68q6-8 12 0M91 68q6-8 12 0" fill="none" stroke="#3B2A20" strokeWidth="3.2" strokeLinecap="round" />
      )}
      {eyes === 'sleepy' && (
        <path d="M57 70q6 7 12 0M91 70q6 7 12 0" fill="none" stroke="#3B2A20" strokeWidth="3.2" strokeLinecap="round" />
      )}
      <circle cx="52" cy="82" r="6" fill="#FF8F7A" opacity="0.55" />
      <circle cx="108" cy="82" r="6" fill="#FF8F7A" opacity="0.55" />
      {kind !== 'parrot' && mouth === 'smile' && (
        <path d="M80 84v5M72 91q8 7 16 0" fill="none" stroke="#3B2A20" strokeWidth="2.6" strokeLinecap="round" />
      )}
      {kind !== 'parrot' && mouth === 'grin' && (
        <>
          <path d="M71 90q9 10 18 0" fill="#3B2A20" stroke="#3B2A20" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M80 84v5" stroke="#3B2A20" strokeWidth="2.6" strokeLinecap="round" />
        </>
      )}
      {mouth === 'open' && (
        <>
          <path d="M72 90q8 12 16 0z" fill="#3B2A20" />
          <ellipse cx="80" cy="95" rx="4" ry="2.6" fill="#E8534A" />
        </>
      )}
      {kind !== 'parrot' && mouth === 'small' && (
        <path d="M80 84v4M74 90q6 4 12 0" fill="none" stroke="#3B2A20" strokeWidth="2.6" strokeLinecap="round" />
      )}
      {feet === 'even' && (
        <>
          <ellipse cx="62" cy="146" rx="12" ry="7" fill="#FFF1DC" />
          <ellipse cx="98" cy="146" rx="12" ry="7" fill="#FFF1DC" />
        </>
      )}
      {feet === 'stride' && (
        <>
          <ellipse cx="50" cy="150" rx="13" ry="7" fill="#FFF1DC" />
          <ellipse cx="108" cy="146" rx="13" ry="7" fill="#FFF1DC" />
        </>
      )}
    </>
  )
}

const POSES: Record<PipPose, () => React.JSX.Element> = {
  hello: () => (
    <>
      <ellipse cx="100" cy="176" rx="44" ry="5" fill="#111" opacity="0.08" />
      <g className="pip-wave pip-anim" style={{ transformOrigin: '142px 124px' }}>
        <ellipse cx="156" cy="100" rx="9" ry="22" fill="currentColor" transform="rotate(25 156 100)" />
        <circle cx="165" cy="78" r="10" fill="#FFF1DC" />
      </g>
      <g transform="translate(20 8)"><Body eyes="open" mouth="smile" /></g>
    </>
  ),
  yum: () => (
    <>
      <g className="pip-chew pip-anim">
        <g transform="translate(20 14)"><Body eyes="happy" mouth="open" /></g>
      </g>
      <path d="M62 160h76l-9 24h-58z" fill="#FFC531" />
      <ellipse cx="100" cy="160" rx="38" ry="7" fill="#F5B000" />
      <circle cx="88" cy="157" r="4" fill="#A8642B" />
      <circle cx="100" cy="154" r="4" fill="#A8642B" />
      <circle cx="112" cy="157" r="4" fill="#A8642B" />
    </>
  ),
  walk: () => (
    <>
      <ellipse cx="96" cy="176" rx="50" ry="5" fill="#111" opacity="0.08" />
      <path d="M122 134Q164 130 180 80" fill="none" stroke="#E8534A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="180" cy="73" r="7" fill="none" stroke="#E8534A" strokeWidth="3" />
      <g className="pip-bob pip-anim">
        <g transform="translate(14 10)"><Body eyes="open" mouth="smile" feet="stride" /></g>
      </g>
    </>
  ),
  resting: () => (
    <>
      <ellipse cx="100" cy="178" rx="64" ry="5" fill="#111" opacity="0.08" />
      <ellipse cx="100" cy="150" rx="62" ry="28" fill="currentColor" />
      <polygon points="108,130 126,126 121,146" fill="#E8534A" />
      <g transform="translate(14 62) scale(0.8)"><Body eyes="sleepy" mouth="small" body={false} feet="none" /></g>
      <ellipse cx="124" cy="166" rx="13" ry="7" fill="#FFF1DC" />
      <g className="pip-zz pip-anim" fill="#3B2A20" fontFamily="Fredoka, sans-serif" fontWeight="600" aria-hidden="true">
        <text x="134" y="100" fontSize="24">z</text>
        <text x="152" y="76" fontSize="18">z</text>
        <text x="166" y="58" fontSize="13">z</text>
      </g>
    </>
  ),
  done: () => (
    <>
      <ellipse cx="100" cy="182" rx="44" ry="5" fill="#111" opacity="0.08" />
      <rect x="24" y="40" width="9" height="9" rx="2" fill="#E8534A" transform="rotate(20 28 44)" />
      <rect x="170" y="48" width="9" height="9" rx="2" fill="#6AB0FF" transform="rotate(-25 174 52)" />
      <circle cx="18" cy="96" r="5" fill="#FFC531" />
      <circle cx="184" cy="104" r="5" fill="#7ED3A4" />
      <rect x="160" y="150" width="9" height="9" rx="2" fill="#FFC531" transform="rotate(35 164 154)" />
      <rect x="30" y="150" width="9" height="9" rx="2" fill="#7ED3A4" transform="rotate(-15 34 154)" />
      <g className="pip-jump pip-anim">
        <ellipse cx="46" cy="104" rx="9" ry="22" fill="currentColor" transform="rotate(-25 46 104)" />
        <circle cx="36" cy="82" r="10" fill="#FFF1DC" />
        <ellipse cx="154" cy="104" rx="9" ry="22" fill="currentColor" transform="rotate(25 154 104)" />
        <circle cx="164" cy="82" r="10" fill="#FFF1DC" />
        <g transform="translate(20 14)"><Body eyes="happy" mouth="grin" /></g>
        <polygon points="100,6 80,46 120,46" fill="#FFC531" />
        <circle cx="100" cy="8" r="6" fill="#E8534A" />
      </g>
    </>
  ),
  ding: () => (
    <>
      <ellipse cx="80" cy="178" rx="44" ry="5" fill="#111" opacity="0.08" />
      <g className="pip-swing pip-anim" style={{ transformOrigin: '158px 72px' }}>
        <circle cx="158" cy="72" r="5" fill="#F5B000" />
        <path d="M136 118q0-38 22-38t22 38l6 12h-56z" fill="#FFC531" />
        <circle cx="158" cy="134" r="6" fill="#3B2A20" />
      </g>
      <path d="M190 96q8 10 0 20M196 88q12 18 0 36" fill="none" stroke="#3B2A20" strokeWidth="3" strokeLinecap="round" aria-hidden="true" />
      <g transform="translate(10 12)"><Body eyes="open" mouth="smile" /></g>
    </>
  ),
}

/** Pip, as a dog, cat, rabbit, hamster, guinea pig, parrot or a generic critter for any other pet: follows the active pet unless `species` is given. */
export function Pip({ pose, size = 190, className, species }: { pose: PipPose; size?: number; className?: string; species?: PipSpecies }) {
  const active = usePipSpecies()
  const kind = species ?? active
  const Pose = POSES[pose]
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={LABELS[pose]} className={className} style={{ color: FUR[kind] }}>
      <SpeciesContext value={kind}>
        <Pose />
      </SpeciesContext>
    </svg>
  )
}

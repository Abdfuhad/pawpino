import { useState } from 'react'
import { Link } from 'react-router'
import { AGE_WORDS } from '@/features/pets/labels'
import { useActivePet } from '@/features/pets/usePets'
import { ChevronRight } from '@/features/today/icons'
import { TabHeader } from '@/shared/layout/TabHeader'
import { toLocalDate } from '@/shared/lib/dates'
import { cn } from '@/shared/lib/utils'
import { Pip } from '@/shared/pip/Pip'
import { pipKindFor } from '@/shared/pip/species'
import { ResourceCard } from './ResourceCard'
import { useSavedTips } from './tipsApi'
import { mixFeed, resourcesFor, resourcesInCategory, TYPE_LABEL, type ResourceType } from './resources'
import { CATEGORY_LABEL, forPet, tipOfTheDay, tipsFor, type TipCategory } from './tips'

type Filter = 'for' | 'saved' | TipCategory | ResourceType

export function TipsPage() {
  const { pet } = useActivePet()
  const [filter, setFilter] = useState<Filter>('for')
  const { data: saved = [] } = useSavedTips()
  if (!pet) return null
  const mine = tipsFor(pet)
  const today = tipOfTheDay(mine, toLocalDate())
  const kind = pipKindFor(pet.species, pet.breed)
  const isResource = filter === 'news' || filter === 'blog' || filter === 'video'
  const resources = isResource ? resourcesFor(kind, filter) : []
  const list = isResource ? [] : filter === 'saved' ? mine.filter((t) => saved.includes(t.slug)) : (filter === 'for' ? mine : mine.filter((t) => t.category === filter)).filter((t) => t.slug !== today?.slug)
  // Tips tabs mix in the videos, blogs and news for that topic; the first tab mixes everything.
  const feedResources = filter === 'for' ? (['video', 'blog', 'news'] as const).flatMap((t) => resourcesFor(kind, t)) : isResource || filter === 'saved' ? [] : resourcesInCategory(kind, filter)
  const feed = mixFeed(list, feedResources)
  const filters: { v: Filter; label: string }[] = [{ v: 'for', label: `For ${pet.name}` }, { v: 'saved', label: 'Saved' }, { v: 'food', label: 'Food' }, { v: 'health', label: 'Health' }, { v: 'training', label: 'Training' }, { v: 'news', label: TYPE_LABEL.news }, { v: 'blog', label: TYPE_LABEL.blog }, { v: 'video', label: TYPE_LABEL.video }]

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-6 pt-4">
      <TabHeader pet={pet} />
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-semibold leading-tight">Tips for {pet.name}</h1>
        <p className="text-[15px] text-brown">Picked for a {AGE_WORDS[pet.age_band]} {pet.breed ?? pet.species}.</p>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist">
        {filters.map((f) => (
          <button key={f.v} type="button" role="tab" aria-selected={filter === f.v} onClick={() => setFilter(f.v)} className={cn('min-h-11 flex-none rounded-3xl border-[2.5px] border-ink px-4 text-[15px] font-semibold', filter === f.v ? 'bg-yellow shadow-[0_3px_0_#111]' : 'bg-white')}>
            {f.label}
          </button>
        ))}
      </div>
      {isResource && (
        <div className="flex flex-col gap-3">
          {resources.map((r) => <ResourceCard key={r.id} r={r} />)}
          {resources.length === 0 && <p className="py-6 text-center text-sm text-brown">Nothing here for {pet.name} yet.</p>}
          <p className="text-center text-xs text-brown">Hand-picked links, last checked 14 Dec 2026. They open on the original site.</p>
        </div>
      )}
      {today && filter === 'for' && (
        <Link to={`/tips/${today.slug}`} className="flex items-center gap-3 rounded-[26px] border-[2.5px] border-ink bg-yellow px-4 py-3.5 shadow-[0_5px_0_#111]">
          <div className="flex flex-1 flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-[0.08em]">Tip of the day</span>
            <span className="text-xl font-semibold leading-tight">{forPet(today.title, pet.name)}</span>
            <span className="text-[13px] font-medium">{today.readMin} min read</span>
          </div>
          <Pip pose="hello" size={84} />
        </Link>
      )}
      <div className="flex flex-col gap-2.5">
        {feed.map((item) => item.kind === 'resource' ? <ResourceCard key={item.resource.id} r={item.resource} /> : ((t) => (
          <Link key={t.slug} to={`/tips/${t.slug}`} className="flex min-h-16 items-center gap-3 rounded-[20px] border-[2.5px] border-ink bg-white px-3 py-2">
            <span className={cn('flex size-11 flex-none items-center justify-center rounded-[14px]', { food: 'bg-peach', health: 'bg-mint', training: 'bg-lilac', exercise: 'bg-sky' }[t.category])} aria-hidden="true"><CategoryIcon c={t.category} /></span>
            <div className="flex flex-1 flex-col">
              <span className="text-base font-semibold">{forPet(t.title, pet.name)}</span>
              <span className="text-[13px] text-brown">{forPet(t.teaser, pet.name)} · {CATEGORY_LABEL[t.category]}</span>
            </div>
            <ChevronRight />
          </Link>
        ))(item.tip))}
        {!isResource && feed.length === 0 && <p className="py-6 text-center text-sm text-brown">{filter === 'saved' ? 'Nothing saved yet. Tap Save on a tip to keep it here.' : `No ${filter === 'for' ? '' : CATEGORY_LABEL[filter as TipCategory].toLowerCase()} tips for ${pet.name} yet.`}</p>}
      </div>
    </div>
  )
}

function CategoryIcon({ c }: { c: TipCategory }) {
  const s = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: '#111', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  if (c === 'food') return <svg {...s}><path d="M4 12h16a8 8 0 01-16 0z" /><path d="M8 8a4 4 0 018 0" /></svg>
  if (c === 'health') return <svg {...s}><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.4A4 4 0 0119 10c0 5.6-7 10-7 10z" /></svg>
  if (c === 'training') return <svg {...s}><path d="M5 12h14M12 5l7 7-7 7" /></svg>
  return <svg {...s}><circle cx="13" cy="4" r="1.6" /><path d="M9 21l2-6 3 2v4M7 12l3-3 3 1 2 3M16 11l2 2" /></svg>
}

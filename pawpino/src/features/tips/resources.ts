import type { TipCategory } from './tips'
import type { PipSpecies } from '@/shared/pip/species'
import json from './resources.json'

export type ResourceType = 'news' | 'blog' | 'video'
export type Resource = {
  id: string
  type: ResourceType
  title: string
  source: string
  url: string
  /** YYYY-MM-DD, only where the source states one. */
  date?: string
  youtubeId?: string
  /** Which tip tab it belongs on as well as the News, Blogs and Videos tabs. */
  category?: TipCategory
  pets: (PipSpecies | 'all')[]
}

export const RESOURCES = json as Resource[]
export const TYPE_LABEL: Record<ResourceType, string> = { news: 'News', blog: 'Blogs', video: 'Videos' }

/** Links that suit this pet's kind (see pipKindFor), newest dated ones first, then the rest in list order. */
export function resourcesFor(kind: PipSpecies, type: ResourceType, all: Resource[] = RESOURCES): Resource[] {
  return all
    .filter((r) => r.type === type && (r.pets.includes('all') || r.pets.includes(kind)))
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
}

/** Videos, blogs and news about one topic (food, health, ...) for this pet's kind. */
export function resourcesInCategory(kind: PipSpecies, category: TipCategory, all: Resource[] = RESOURCES): Resource[] {
  return (['video', 'blog', 'news'] as const).flatMap((t) => resourcesFor(kind, t, all)).filter((r) => r.category === category)
}

export const thumbnailUrl = (youtubeId: string) => `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`

export type FeedItem<T> = { kind: 'tip'; tip: T } | { kind: 'resource'; resource: Resource }

/** One feed: two tips, then a video, two tips, a blog, two tips, a news item, and so on. Leftovers go at the end. */
export function mixFeed<T>(tips: T[], resources: Resource[], every = 2): FeedItem<T>[] {
  const types: ResourceType[] = ['video', 'blog', 'news']
  const queues = types.map((t) => resources.filter((r) => r.type === t))
  const feed: FeedItem<T>[] = []
  let turn = 0
  const nextResource = () => {
    for (let i = 0; i < types.length; i++) {
      const q = queues[(turn + i) % types.length]
      if (q.length) { turn = (turn + i + 1) % types.length; return q.shift()! }
    }
  }
  tips.forEach((tip, i) => {
    feed.push({ kind: 'tip', tip })
    if ((i + 1) % every === 0) { const r = nextResource(); if (r) feed.push({ kind: 'resource', resource: r }) }
  })
  for (let r = nextResource(); r; r = nextResource()) feed.push({ kind: 'resource', resource: r })
  return feed
}

import { useState } from 'react'
import { formatDate } from '@/shared/lib/dates'
import { cn } from '@/shared/lib/utils'
import { thumbnailUrl, type Resource } from './resources'

const TILE = { news: 'bg-sky', blog: 'bg-peach', video: 'bg-lilac' } as const

/** External link card. Videos show their YouTube thumbnail; articles get a coloured source tile. */
export function ResourceCard({ r }: { r: Resource }) {
  const [thumbFailed, setThumbFailed] = useState(false)
  const showThumb = r.type === 'video' && r.youtubeId && !thumbFailed
  return (
    <a href={r.url} target="_blank" rel="noreferrer" className="flex flex-col overflow-hidden rounded-[20px] border-[2.5px] border-ink bg-white">
      {showThumb ? (
        <div className="relative aspect-video w-full border-b-[2.5px] border-ink bg-ink">
          <img src={thumbnailUrl(r.youtubeId!)} alt="" loading="lazy" onError={() => setThumbFailed(true)} className="size-full object-cover" />
          <span className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[2.5px] border-ink bg-yellow" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#111"><path d="M7 4l13 8-13 8z" /></svg>
          </span>
        </div>
      ) : (
        <div className={cn('flex h-14 items-center px-3.5 text-sm font-semibold', TILE[r.type])}>{r.source}</div>
      )}
      <div className="flex flex-col gap-1 px-3.5 py-3">
        <span className="text-base font-semibold leading-snug">{r.title}</span>
        <span className="text-[13px] text-brown">{r.source}{r.date ? ` · ${formatDate(r.date)}` : ''} · opens in a new tab</span>
      </div>
    </a>
  )
}

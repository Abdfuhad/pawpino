import { Link } from 'react-router'
import { CATEGORY_LABEL, forPet, tipsFor, tipsOfTheDay } from '@/features/tips/tips'
import type { Pet } from '@/features/pets/petsApi'
import { toLocalDate } from '@/shared/lib/dates'

/** Two or three tips for this pet, under the task lists. Each opens the full tip. */
export function TodayTips({ pet }: { pet: Pet }) {
  const tips = tipsOfTheDay(tipsFor(pet), toLocalDate(), 3)
  if (tips.length === 0) return null
  return (
    <section aria-label="Tips for today" className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="text-base font-semibold">Tips for {pet.name}</span>
        <Link to="/tips" className="text-[13px] font-semibold underline">See all</Link>
      </div>
      {tips.map((t) => (
        <Link key={t.slug} to={`/tips/${t.slug}`} className="flex min-h-15 flex-col justify-center gap-0.5 rounded-[18px] border-[2.5px] border-ink bg-white px-3 py-2">
          <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-brown">{CATEGORY_LABEL[t.category]}</span>
          <span className="text-[15px] font-semibold leading-snug">{forPet(t.title, pet.name)}</span>
          <span className="text-[13px] text-brown">{forPet(t.teaser, pet.name)}</span>
        </Link>
      ))}
    </section>
  )
}

import { useQuery } from '@tanstack/react-query'
import { useLocation, useParams } from 'react-router'
import { toast } from 'sonner'
import { AGE_LABEL, SEX_LABEL, SPECIES_LABEL } from '@/features/pets/labels'
import { PetAvatar } from '@/features/pets/PetAvatar'
import { BigButton } from '@/shared/components/BigButton'
import { Pip } from '@/shared/pip/Pip'
import { fetchPublicCard } from './profileApi'

export function ShareCardPage() {
  const { petId = '' } = useParams()
  const { pathname } = useLocation()
  const { data: card, isLoading, error } = useQuery({ queryKey: ['public_cards', petId], queryFn: () => fetchPublicCard(petId) })

  const share = async () => {
    const url = window.location.origin + pathname
    if (navigator.share) {
      await navigator.share({ title: `${card?.name}'s Pawpino card`, url }).catch(() => undefined)
      return
    }
    await navigator.clipboard.writeText(url)
    toast.success('Link copied')
  }

  if (isLoading) return <p className="p-6 text-brown">Fetching the card…</p>
  if (error || !card) return <p className="p-6 text-brown">This card has wandered off.</p>
  const chips = [SPECIES_LABEL[card.species], SEX_LABEL[card.sex], AGE_LABEL[card.age_band]]

  return (
    <div className="flex flex-1 flex-col items-center gap-5 px-6 pb-7 pt-6">
      <span className="text-xs font-semibold uppercase tracking-[0.08em] text-brown">Pawpino care card</span>
      <article className="flex w-full max-w-[340px] flex-col items-center gap-4 rounded-[28px] border-[2.5px] border-ink bg-yellow p-6 shadow-[0_6px_0_#111]" style={{ aspectRatio: '4 / 5' }}>
        <PetAvatar pet={{ name: card.name, species: card.species, photo_url: card.photo_url }} size={140} className="rounded-3xl" />
        <div className="text-center">
          <h1 className="text-[30px] font-semibold leading-tight">{card.name}</h1>
          {card.breed && <p className="text-[15px] text-brown">{card.breed}</p>}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {chips.map((c) => <span key={c} className="rounded-3xl border-2 border-ink bg-white px-3 py-1 text-sm font-semibold">{c}</span>)}
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2 text-[13px] font-semibold"><Pip pose="hello" size={28} /> Made with Pawpino</div>
      </article>
      <BigButton onClick={share}>Share</BigButton>
    </div>
  )
}

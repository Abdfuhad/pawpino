import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useActivePet } from '@/features/pets/usePets'
import { BigButton } from '@/shared/components/BigButton'
import { BackArrow } from '@/shared/layout/PageHeader'
import { cn } from '@/shared/lib/utils'
import { Pip } from '@/shared/pip/Pip'
import { ALL_TIPS, CATEGORY_LABEL, forPet } from './tips'
import { useSavedTips, useToggleSavedTip } from './tipsApi'

export function TipDetailPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const { pet } = useActivePet()
  const tip = ALL_TIPS.find((t) => t.slug === slug)
  const { data: saved = [] } = useSavedTips()
  const toggle = useToggleSavedTip()
  const [helpful, setHelpful] = useState<string | null>(() => localStorage.getItem(`pawpino.tipHelpful.${slug}`))
  if (!tip) return <p className="p-6 text-brown">That tip has wandered off.</p>
  const name = pet?.name ?? 'your pet'
  const isSaved = saved.includes(tip.slug)
  const vote = (v: 'yes' | 'no') => { localStorage.setItem(`pawpino.tipHelpful.${slug}`, v); setHelpful(v) }

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7 pt-4">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Back" onClick={() => navigate('/tips')} className="flex size-11 items-center justify-center rounded-full border-2 border-ink bg-white"><BackArrow /></button>
        <button type="button" aria-label={isSaved ? 'Unsave tip' : 'Save tip'} aria-pressed={isSaved} onClick={() => toggle.mutate({ slug: tip.slug, saved: isSaved })} className={cn('flex min-h-11 items-center gap-1.5 rounded-3xl border-2 border-ink px-3.5 text-sm font-semibold', isSaved ? 'bg-yellow' : 'bg-white')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill={isSaved ? '#111' : 'none'} stroke="#111" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </div>
      <div className="flex justify-center"><Pip pose={tip.category === 'food' ? 'yum' : tip.category === 'exercise' ? 'walk' : 'hello'} size={120} /></div>
      <span className="text-[13px] font-medium text-brown">{CATEGORY_LABEL[tip.category]} · {tip.readMin} min read</span>
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] font-semibold leading-tight">{forPet(tip.title, name)}</h1>
        <p className="text-[15px] text-brown">{forPet(tip.teaser, name)}.</p>
      </div>
      <div className="flex flex-col gap-3 rounded-[22px] border-[2.5px] border-ink bg-white p-4">
        {tip.sections.map((s) => (
          <p key={s.heading} className="text-[15px] leading-relaxed"><b className="font-semibold">{s.heading}</b> {forPet(s.body, name)}</p>
        ))}
      </div>
      {tip.logPrompt && (
        <div className="flex items-center gap-3 rounded-[20px] border-[2.5px] border-ink bg-paleyellow px-3.5 py-3">
          <Pip pose="resting" size={40} />
          <span className="text-sm font-medium">{forPet(tip.logPrompt, name)}</span>
        </div>
      )}
      <div className="flex-1" />
      {tip.logPrompt && <BigButton onClick={() => navigate('/mood')}>Log what I noticed</BigButton>}
      <div className="flex min-h-11 items-center justify-center gap-2 text-[15px] font-medium">
        {helpful ? <span className="text-brown">Thanks for letting Pip know!</span> : (
          <>Was this helpful?
            <button type="button" onClick={() => vote('yes')} className="font-semibold underline">Yes</button>/
            <button type="button" onClick={() => vote('no')} className="font-semibold underline">No</button>
          </>
        )}
      </div>
    </div>
  )
}

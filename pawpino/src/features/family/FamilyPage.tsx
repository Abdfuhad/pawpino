import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useSession } from '@/features/auth/useSession'
import { PetAvatar } from '@/features/pets/PetAvatar'
import type { Pet } from '@/features/pets/petsApi'
import { useActivePet } from '@/features/pets/usePets'
import { BigButton } from '@/shared/components/BigButton'
import { Field } from '@/shared/components/Field'
import { PageHeader } from '@/shared/layout/PageHeader'
import { inviteUrl, tokenFromLink } from './familyApi'
import { QrScanner } from './QrScanner'
import { useCreateInvite, useInvite, useMembers, useRemoveMember } from './useFamily'

type View = 'choose' | 'invite' | 'scan'

export function FamilyPage() {
  const [view, setView] = useState<View>('choose')
  const back = view === 'choose' ? '/profile' : undefined
  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7">
      <PageHeader title="Family sharing" back={back ?? true} />
      {view === 'choose' && <Choose onPick={setView} />}
      {view === 'invite' && <Invite />}
      {view === 'scan' && <Scan />}
      {view !== 'choose' && <BigButton variant="ghost" onClick={() => setView('choose')}>Start over</BigButton>}
    </div>
  )
}

function Choose({ onPick }: { onPick: (v: View) => void }) {
  const { pets } = useActivePet()
  const uid = useSession().session?.user.id
  const shared = pets.filter((p) => p.owner_id !== uid)
  return (
    <>
      <p className="text-[15px] text-brown">Share reminders, health info and the emergency card with the people who help care for your pets.</p>
      <BigButton onClick={() => onPick('invite')}>Invite family</BigButton>
      <BigButton variant="secondary" onClick={() => onPick('scan')}>Join a family</BigButton>
      {shared.length > 0 && (
        <section aria-label="Shared with you" className="flex flex-col gap-2">
          <span className="text-base font-semibold">Shared with you</span>
          {shared.map((p) => <LeaveRow key={p.id} pet={p} userId={uid} />)}
        </section>
      )}
    </>
  )
}

function LeaveRow({ pet, userId }: { pet: Pet; userId?: string }) {
  const leave = useRemoveMember(pet.id)
  const onLeave = () => {
    if (userId && window.confirm(`Leave ${pet.name}’s family? You’ll stop seeing ${pet.name}’s reminders and health info.`)) leave.mutate(userId, { onError: (e) => toast.error(e.message) })
  }
  return (
    <div className="flex items-center gap-3 rounded-[18px] border-[2.5px] border-ink bg-white px-3 py-2">
      <PetAvatar pet={pet} size={40} />
      <span className="flex-1 text-base font-semibold">{pet.name}</span>
      <button type="button" onClick={onLeave} className="min-h-11 text-[15px] font-semibold text-coral underline">Leave</button>
    </div>
  )
}

function Invite() {
  const { pets } = useActivePet()
  const uid = useSession().session?.user.id
  const mine = pets.filter((p) => p.owner_id === uid)
  const [petId, setPetId] = useState<string | null>(null)
  const pet = mine.find((p) => p.id === petId) ?? (mine.length === 1 ? mine[0] : undefined)
  if (mine.length === 0) return <p className="text-brown">Add a pet first, then you can invite family to share it.</p>
  return (
    <>
      {mine.length > 1 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-base font-semibold">Which pet are you sharing?</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {mine.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={pet?.id === p.id} onClick={() => setPetId(p.id)}
                className={`flex min-h-11 items-center gap-2 rounded-3xl border-[2.5px] border-ink px-3 text-[15px] font-semibold ${pet?.id === p.id ? 'bg-yellow shadow-[0_3px_0_#111]' : 'bg-white'}`}>
                <PetAvatar pet={p} size={28} className="rounded-full" />{p.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {pet && <InvitePanel key={pet.id} pet={pet} />}
    </>
  )
}

function InvitePanel({ pet }: { pet: Pet }) {
  const { data: invite, isLoading } = useInvite(pet.id)
  const create = useCreateInvite(pet.id)
  // Open with a live link: reuse the current one, or make the first one.
  useEffect(() => {
    if (!isLoading && !invite && create.isIdle) create.mutate(undefined, { onError: (e) => toast.error(e.message) })
  }, [isLoading, invite, create])
  const url = invite ? inviteUrl(invite.token) : ''
  const copy = async () => { await navigator.clipboard.writeText(url); toast.success('Link copied') }
  const share = async () => {
    if (navigator.share) await navigator.share({ title: `Join ${pet.name}’s family on Pawpino`, url }).catch(() => undefined)
    else await copy()
  }
  return (
    <>
      <section aria-label={`Invite to ${pet.name}’s family`} className="flex flex-col items-center gap-3 rounded-[22px] border-[2.5px] border-ink bg-white p-4">
        {url ? <QRCodeSVG value={url} size={200} marginSize={1} role="img" aria-label={`QR code to join ${pet.name}’s family`} /> : <p className="py-10 text-brown">Making the link…</p>}
        <p className="break-all text-center text-[13px] text-brown">{url}</p>
        <p className="text-center text-[13px] text-brown">Works for 7 days. Anyone with it can join, so share it only with family.</p>
      </section>
      <div className="grid grid-cols-2 gap-2">
        <BigButton disabled={!url} onClick={share}>Share link</BigButton>
        <BigButton variant="secondary" disabled={!url} onClick={copy}>Copy link</BigButton>
      </div>
      <BigButton variant="ghost" disabled={create.isPending} onClick={() => create.mutate(undefined, { onSuccess: () => toast('Old link stopped working'), onError: (e) => toast.error(e.message) })}>Make a new link</BigButton>
      <Members pet={pet} />
    </>
  )
}

function Members({ pet }: { pet: Pet }) {
  const { data: members = [] } = useMembers(pet.id)
  const remove = useRemoveMember(pet.id)
  return (
    <section aria-label="Family members" className="flex flex-col gap-2">
      <span className="text-base font-semibold">{pet.name}’s family</span>
      {members.length === 0 && <p className="text-[15px] text-brown">No one has joined yet.</p>}
      {members.map((m) => {
        const name = m.display_name || 'Family member'
        return (
          <div key={m.user_id} className="flex items-center gap-3 rounded-[18px] border-[2.5px] border-ink bg-white px-3 py-2">
            <span className="flex-1 text-base font-semibold">{name}</span>
            <button type="button" aria-label={`Remove ${name}`} className="min-h-11 text-[15px] font-semibold text-coral underline"
              onClick={() => window.confirm(`Remove ${name} from ${pet.name}’s family? They’ll stop seeing ${pet.name}’s info.`) && remove.mutate(m.user_id, { onError: (e) => toast.error(e.message) })}>
              Remove
            </button>
          </div>
        )
      })}
    </section>
  )
}

function Scan() {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const go = (raw: string) => {
    const token = tokenFromLink(raw)
    if (token) navigate(`/join/${token}`)
    else toast.error('That doesn’t look like a Pawpino invite. Try the QR code or link again.')
  }
  return (
    <>
      <p className="text-[15px] text-brown">Point your camera at the QR code on the admin’s phone.</p>
      <QrScanner onScan={go} />
      <Field label="Or paste an invite link" placeholder="https://…/join/…" value={text} onChange={(e) => setText(e.target.value)} />
      <BigButton disabled={!text.trim()} onClick={() => go(text)}>Continue</BigButton>
    </>
  )
}

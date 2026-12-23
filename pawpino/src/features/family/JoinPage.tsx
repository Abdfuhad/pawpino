import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { useSession } from '@/features/auth/useSession'
import { PetAvatar } from '@/features/pets/PetAvatar'
import { setActivePetId } from '@/features/pets/usePets'
import { BigButton } from '@/shared/components/BigButton'
import { queryKeys } from '@/shared/lib/queryKeys'
import { Pip } from '@/shared/pip/Pip'
import { joinPet, previewInvite } from './familyApi'
import { setPendingJoin } from './pendingJoin'

/** Where an invite link or QR lands. */
export function JoinPage() {
  const { token = '' } = useParams()
  const { session, loading } = useSession()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const preview = useQuery({ queryKey: queryKeys.family.preview(token), queryFn: () => previewInvite(token), enabled: !!session })
  const join = useMutation({
    mutationFn: () => joinPet(token),
    onSuccess: (petId) => {
      qc.invalidateQueries({ queryKey: queryKeys.pets.all() })
      setActivePetId(petId)
      toast.success(`You’re in! ${preview.data?.pet_name ?? 'Your new pet'} is on your Today tab.`)
      navigate('/today', { replace: true })
    },
    onError: (e: Error) => toast.error(e.message),
  })
  const logInFirst = (to: string) => { setPendingJoin(token); navigate(to) }

  if (loading) return null
  const shell = (children: React.ReactNode) => (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-8 text-center">{children}</div>
  )

  if (!session) {
    return shell(<>
      <Pip pose="hello" size={140} />
      <h1 className="text-[26px] font-semibold leading-tight">You’ve been invited to a pet family</h1>
      <p className="text-[15px] text-brown">Log in or create an account, then we’ll bring you right back to join.</p>
      <BigButton onClick={() => logInFirst('/login')}>Log in to join</BigButton>
      <BigButton variant="secondary" onClick={() => logInFirst('/signup')}>Create an account</BigButton>
    </>)
  }
  if (preview.isLoading) return shell(<p className="text-brown">Checking the invite…</p>)
  const pet = preview.data
  if (!pet) {
    return shell(<>
      <Pip pose="ding" size={120} />
      <h1 className="text-[24px] font-semibold leading-tight">This invite has expired</h1>
      <p className="text-[15px] text-brown">Ask the pet’s admin for a fresh link or QR code.</p>
      <BigButton onClick={() => navigate('/today', { replace: true })}>Back to Today</BigButton>
    </>)
  }
  return shell(<>
    <PetAvatar pet={{ name: pet.pet_name, species: pet.species, photo_url: pet.photo_url }} size={120} className="rounded-3xl" />
    <h1 className="text-[26px] font-semibold leading-tight">Join {pet.pet_name}’s family?</h1>
    <p className="max-w-[300px] text-[15px] text-brown">
      {pet.owner_name ?? 'Their owner'} is sharing {pet.pet_name}’s reminders, health info and emergency card with you. You can help with walks and meals too.
    </p>
    <BigButton disabled={join.isPending} onClick={() => join.mutate()}>{join.isPending ? 'Joining…' : `Join ${pet.pet_name}’s family`}</BigButton>
    <BigButton variant="ghost" onClick={() => navigate('/today', { replace: true })}>Not now</BigButton>
  </>)
}

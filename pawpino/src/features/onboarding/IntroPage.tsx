import { Link, useNavigate } from 'react-router'
import { BigButton } from '@/shared/components/BigButton'
import { PipSays } from '@/shared/components/PipSays'
import { PawMark } from './WelcomePage'

const BENEFITS = [
  { title: 'Never miss a thing', body: 'Meals, medicine and vet visits, right on time.', bg: 'bg-peach', icon: <BellIcon /> },
  { title: 'Spot changes early', body: 'Keep track of activity, vaccines and mood.', bg: 'bg-mint', icon: <HeartIcon /> },
  { title: 'Tips that fit', body: "Friendly advice for your pet's age and size.", bg: 'bg-paleyellow', icon: <BulbIcon /> },
]

export function IntroPage() {
  const navigate = useNavigate()
  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7 pt-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[22px] font-semibold"><PawMark />Pawpino</div>
        <Link to="/setup/pet" className="flex min-h-11 min-w-11 items-center justify-center text-[15px] font-medium">Skip</Link>
      </div>
      <PipSays size={104}>Here's how I'll help you and your pet.</PipSays>
      <h1 className="mt-1 text-[30px] font-semibold leading-[1.12]">Everything your pet needs, in one place</h1>
      <div className="flex flex-col gap-3">
        {BENEFITS.map((b) => (
          <div key={b.title} className="flex items-center gap-3.5 rounded-[22px] border-[2.5px] border-ink bg-white p-3.5">
            <span className={`flex size-13 flex-none items-center justify-center rounded-2xl ${b.bg}`} aria-hidden="true">{b.icon}</span>
            <div className="flex flex-col">
              <span className="text-[17px] font-semibold">{b.title}</span>
              <span className="text-sm leading-snug text-brown">{b.body}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="flex-1" />
      <BigButton onClick={() => navigate('/setup/pet')}>Set up my pet</BigButton>
    </div>
  )
}

const stroke = { fill: 'none', stroke: '#111', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
function BellIcon() { return <svg width="26" height="26" viewBox="0 0 24 24" {...stroke}><path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0" /></svg> }
function HeartIcon() { return <svg width="26" height="26" viewBox="0 0 24 24" {...stroke}><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.4A4 4 0 0119 10c0 5.6-7 10-7 10z" /></svg> }
function BulbIcon() { return <svg width="26" height="26" viewBox="0 0 24 24" {...stroke}><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9V16h7v-2.1A6 6 0 0012 3z" /></svg> }

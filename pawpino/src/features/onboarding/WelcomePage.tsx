import { Link, useNavigate } from 'react-router'
import { BigButton } from '@/shared/components/BigButton'
import { PhoneShell } from '@/shared/layout/PhoneShell'
import { Pip } from '@/shared/pip/Pip'

export function WelcomePage() {
  const navigate = useNavigate()
  return (
    <PhoneShell>
      <div className="flex flex-1 flex-col gap-4 px-6 pb-7 pt-5">
        <img src="/logo-text.svg" alt="Pawpino" className="h-9 self-start" />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Pip pose="hello" size={270} />
          <h1 className="text-[30px] font-semibold leading-tight">Hello, pet parent!</h1>
          <p className="max-w-[300px] text-base text-brown">
            I'm Pip. Let's take care of your furry friend together, one happy day at a time.
          </p>
        </div>
        <BigButton onClick={() => navigate('/intro')}>Let's get started</BigButton>
        <Link to="/login" className="flex min-h-11 items-center justify-center text-[15px] font-medium">
          I already have an account.&nbsp;<span className="font-semibold underline">Log in</span>
        </Link>
      </div>
    </PhoneShell>
  )
}

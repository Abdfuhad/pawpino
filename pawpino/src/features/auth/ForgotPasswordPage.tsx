import { useState } from 'react'
import { Link } from 'react-router'
import { BigButton } from '@/shared/components/BigButton'
import { Field } from '@/shared/components/Field'
import { Pip } from '@/shared/pip/Pip'
import { AuthShell } from './AuthShell'

/** UI only: no reset email is sent in v1 (see plan, Out of scope). */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  return (
    <AuthShell title="Reset password" back="/login">
      <div className="flex items-center gap-3">
        <Pip pose="ding" size={72} />
        <h1 className="text-[24px] font-semibold leading-tight">Forgot your password?</h1>
      </div>
      {sent ? (
        <div className="rounded-card border-[2.5px] border-ink bg-sky p-4">
          <p className="font-semibold">Check your inbox</p>
          <p className="text-sm text-brown">If {email} has an account, a reset link is on its way.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-brown">No worries. Tell us your email and we'll send a link to choose a new one.</p>
          <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <p className="rounded-card bg-paleyellow px-3 py-2 text-[13px] text-brown">The link works for 30 minutes. Check your spam folder if you can't find it.</p>
        </>
      )}
      <div className="flex-1" />
      {!sent && <BigButton disabled={!email.includes('@')} onClick={() => setSent(true)}>Send reset link</BigButton>}
      <Link to="/login" className="flex min-h-11 items-center justify-center text-[15px] font-semibold underline">Back to log in</Link>
    </AuthShell>
  )
}

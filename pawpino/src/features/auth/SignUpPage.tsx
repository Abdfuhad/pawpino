import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { BigButton } from '@/shared/components/BigButton'
import { afterAuthPath } from '@/features/family/pendingJoin'
import { Field } from '@/shared/components/Field'
import { AppleIcon, AuthShell, GoogleIcon, OrDivider } from './AuthShell'
import { signUpWithEmail } from './authApi'

const schema = z.object({ name: z.string().trim().min(1), email: z.email(), password: z.string().min(8) })

export function SignUpPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [agreed, setAgreed] = useState(false)
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const valid = schema.safeParse(form).success && agreed

  async function submit() {
    setBusy(true)
    setError(null)
    try {
      await signUpWithEmail(form)
      navigate(afterAuthPath('/setup/card'))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Create account" back="/setup/goals">
      <p className="text-sm text-brown">Save your pet's card so it's safe on every phone.</p>
      <h1 className="text-[26px] font-semibold leading-tight">Create your account</h1>
      <div className="flex flex-col gap-2">
        <BigButton variant="secondary" icon={<GoogleIcon />} onClick={() => toast('Google sign-in is coming soon. Use your email for now.')}>Continue with Google</BigButton>
        <BigButton variant="secondary" icon={<AppleIcon />} onClick={() => toast('Apple sign-in is coming soon. Use your email for now.')}>Continue with Apple</BigButton>
      </div>
      <OrDivider>or sign up with email</OrDivider>
      <Field label="What should we call you?" placeholder="Your first name" autoComplete="given-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <Field label="Email" type="email" placeholder="you@example.com" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <Field
        label="Password"
        type={show ? 'text' : 'password'}
        placeholder="At least 8 characters"
        autoComplete="new-password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        right={
          <button type="button" onClick={() => setShow((s) => !s)} className="text-[13px] font-semibold underline">
            {show ? 'Hide' : 'Show'}
          </button>
        }
      />
      <label className="flex min-h-11 items-center gap-2.5 text-[13px] leading-snug text-brown">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="size-[22px] flex-none accent-ink" />
        I agree to the Terms and Privacy Policy.
      </label>
      {error && <p role="alert" className="text-sm text-coral">{error}</p>}
      <div className="flex-1" />
      <BigButton disabled={!valid || busy} onClick={submit}>Create account</BigButton>
      <Link to="/login" className="flex min-h-11 items-center justify-center text-[15px] font-medium">
        Already have an account?&nbsp;<span className="font-semibold underline">Log in</span>
      </Link>
    </AuthShell>
  )
}

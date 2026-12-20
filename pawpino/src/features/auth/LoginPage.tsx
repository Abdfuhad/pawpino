import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { BigButton } from '@/shared/components/BigButton'
import { afterAuthPath } from '@/features/family/pendingJoin'
import { Field } from '@/shared/components/Field'
import { Pip } from '@/shared/pip/Pip'
import { AppleIcon, AuthShell, GoogleIcon, OrDivider } from './AuthShell'
import { signInWithEmail } from './authApi'

export function LoginPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const valid = form.email.includes('@') && form.password.length > 0

  async function submit() {
    setBusy(true)
    setError(null)
    try {
      await signInWithEmail(form)
      navigate(afterAuthPath('/today'))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Log in" back="/">
      <img src="/logo.svg" alt="Pawpino" className="mx-auto h-24" />
      <div className="flex items-center gap-3">
        <Pip pose="hello" size={72} />
        <p className="text-sm text-brown">Welcome back! Your pet missed you.</p>
      </div>
      <h1 className="text-[26px] font-semibold leading-tight">Log in</h1>
      <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <Field
        label="Password"
        type="password"
        autoComplete="current-password"
        placeholder="Your password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        right={<Link to="/forgot" className="text-[13px] font-semibold underline">Forgot password?</Link>}
      />
      {error && <p role="alert" className="text-sm text-coral">{error}</p>}
      <BigButton disabled={!valid || busy} onClick={submit}>Log in</BigButton>
      <OrDivider>or</OrDivider>
      <div className="flex flex-col gap-2">
        <BigButton variant="secondary" icon={<GoogleIcon />} onClick={() => toast('Google sign-in is coming soon. Use your email for now.')}>Continue with Google</BigButton>
        <BigButton variant="secondary" icon={<AppleIcon />} onClick={() => toast('Apple sign-in is coming soon. Use your email for now.')}>Continue with Apple</BigButton>
      </div>
      <div className="flex-1" />
      <Link to="/signup" className="flex min-h-11 items-center justify-center text-[15px] font-medium">
        New here?&nbsp;<span className="font-semibold underline">Create an account</span>
      </Link>
    </AuthShell>
  )
}

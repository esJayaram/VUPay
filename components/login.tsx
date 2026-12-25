'use client'
import { useEffect, useState } from 'react'
import { signIn } from 'next-auth/react'
import { Logo, Theme, Field, request, message } from './shared'
import { Button } from './ui/button'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { VCard } from './card'
export function Login({
  local,
  signup,
  destination,
  invite,
}: {
  local: boolean
  signup: boolean
  destination: string
  invite: string
}) {
  const [ready, mount] = useState(false)
  useEffect(() => mount(true), [])
  const [join, setJoin] = useState(signup),
    [phone, setPhone] = useState(''),
    [code, setCode] = useState(''),
    [pin, setPin] = useState(''),
    [name, setName] = useState(''),
    [step, setStep] = useState(false),
    [hint, setHint] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  async function send() {
    setError('')
    setBusy(true)
    try {
      const result = await request<{ localCode?: string }>('/api/auth/otp', { phone })
      setHint(
        result.localCode
          ? 'Local test code ' + result.localCode
          : 'Check your mobile for a six-digit code.',
      )
      setStep(true)
      setCode('')
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy(false)
    }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!step) return send()
    setBusy(true)
    setError('')
    try {
      const result = await signIn('credentials', {
        phone,
        code,
        name,
        pin,
        invite,
        mode: join ? 'signup' : 'login',
        redirect: false,
      })
      if (!result?.ok || result.error) {
        setError('Sign-in failed. Check the account, PIN and code. Request a new code to retry.')
        setCode('')
        return
      }
      window.location.assign(join ? '/dashboard' : destination)
    } catch {
      setError('Sign-in unavailable. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <main id="main" className="wrap">
      <div className="navrow">
        <Logo />
        <Theme />
      </div>
      <div className="auth-grid">
        <section className="auth-art">
          <h1>
            Your Money.
            <br />
            <span className="accent">Your Way.</span>
          </h1>
          <VCard />
        </section>
        <form method="post" className="panel pad stack" onSubmit={submit}>
          <div className="kicker">
            <LockKeyhole size={15} /> SANDBOX ACCESS
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight">
            {step ? 'Verify your mobile' : join ? 'Open a free account' : 'Welcome back'}
          </h2>
          <p className="muted text-sm">
            {local
              ? 'Local testing only. Use a fictional mobile number and a unique test PIN.'
              : 'Test wallet only. Use your authorised SMS test number.'}
          </p>
          {!step ? (
            <>
              {join && (
                <Field
                  label="Display name"
                  minLength={2}
                  maxLength={48}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              )}
              <Field
                autoComplete="tel-national"
                label="Mobile number (+91)"
                inputMode="numeric"
                value={phone}
                pattern="[6-9][0-9]{9}"
                placeholder="10-digit mobile number"
                maxLength={10}
                required
                onChange={(e) => setPhone(e.target.value)}
              />
            </>
          ) : (
            <>
              <div className="notice" role="status">
                {hint}
              </div>
              <Field
                autoComplete="one-time-code"
                required
                inputMode="numeric"
                label="Verification code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              {!join && (
                <Field
                  autoComplete="off"
                  type="password"
                  inputMode="numeric"
                  label="VUPAY PIN (if set)"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                />
              )}
              <div className="line text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setStep(false)
                    setError('')
                  }}
                >
                  Change number
                </button>
                <button type="button" className="accent" disabled={busy} onClick={send}>
                  Resend code
                </button>
              </div>
            </>
          )}
          {error && (
            <p className="loss" role="alert">
              {error}
            </p>
          )}
          <Button disabled={!ready || busy}>
            {busy ? 'Please wait…' : step ? 'Verify and continue' : 'Get verification code'}{' '}
            <ArrowRight size={17} />
          </Button>
          <button
            type="button"
            className="text-sm font-bold accent"
            onClick={() => {
              setJoin(!join)
              setStep(false)
              setError('')
              setPin('')
            }}
          >
            {join ? 'Already registered? Login' : 'New to VUPAY? Open free account'}
          </button>
        </form>
      </div>
    </main>
  )
}

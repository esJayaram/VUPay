'use client'
import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { signOut } from 'next-auth/react'
import Link from 'next/link'
import {
  ArrowLeftRight,
  ChartPie,
  CreditCard,
  Gift,
  LayoutGrid,
  LogOut,
  ReceiptText,
  ShieldCheck,
  ScanFace,
  Check,
  RefreshCw,
} from 'lucide-react'
import { type Profile, type Action } from '@/lib/model'
import { Logo, Theme, request, message, Field } from './shared'
import { Button } from './ui/button'
import { Dialog } from './ui/dialog'
type WalletCtx = {
  data: Profile
  busy: boolean
  save: (action: Action) => Promise<boolean>
  refresh: () => Promise<void>
}
const WalletContext = createContext<WalletCtx | null>(null)
export function useWallet() {
  return useContext(WalletContext)!
}
const pages = [
  ['Overview', '', LayoutGrid],
  ['Transfer', '/transfer', ArrowLeftRight],
  ['Cards', '/cards', CreditCard],
  ['Bills', '/bills', ReceiptText],
  ['Analytics', '/analytics', ChartPie],
  ['Rewards', '/rewards', Gift],
] as const
export function WalletShell({
  initial,
  path,
  children,
}: {
  initial: Profile
  path: string
  children: React.ReactNode
}) {
  const [data, set] = useState(initial),
    [busy, setBusy] = useState(false),
    [kyc, show] = useState(initial.kyc === 'NEW')
  const lock = useRef(false)
  useEffect(() => set(initial), [initial])
  async function refresh() {
    try {
      set(await request<Profile>('/api/wallet'))
    } catch (e) {
      toast.error(message(e))
    }
  }
  useEffect(() => {
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [])
  async function save(action: Action) {
    if (lock.current) return false
    lock.current = true
    setBusy(true)
    try {
      const result = await request('/api/wallet', action)
      toast.success(result.message)
      await refresh()
      return true
    } catch (e) {
      toast.error(message(e))
      return false
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return (
    <WalletContext.Provider value={{ data, save, busy, refresh }}>
      <header className="topbar">
        <div className="wrap navrow">
          <Logo />
          <div className="flex items-center gap-2">
            <span className="badge">Sandbox</span>
            <Theme />
            <Button
              size="icon"
              variant="ghost"
              aria-label="Sign out"
              onClick={() => signOut({ callbackUrl: '/' })}
            >
              <LogOut size={19} />
            </Button>
          </div>
        </div>
      </header>
      <div className="wrap workspace">
        <aside className="sidebar">
          <nav aria-label="Wallet">
            {pages.map(([label, part, Icon]) => (
              <Link
                prefetch={false}
                key={label}
                href={'/dashboard' + part}
                aria-current={path === '/dashboard' + part ? 'page' : undefined}
              >
                <Icon size={19} />
                {label}
              </Link>
            ))}
            {data.admin && (
              <Link href="/admin">
                <ShieldCheck size={19} />
                Admin
              </Link>
            )}
          </nav>
        </aside>
        <main id="main" className="min-w-0 stack">
          <div className="line">
            <div>
              <p className="muted text-sm">{data.name} · Test wallet</p>
              <h1 className="page-title">
                {pages.find(([, part]) => path === '/dashboard' + part)?.[0]}
              </h1>
            </div>
            <Button size="icon" variant="outline" aria-label="Refresh wallet" onClick={refresh}>
              <RefreshCw size={18} />
            </Button>
          </div>
          {data.kyc !== 'APPROVED' && (
            <div className="notice line flex-wrap">
              <span>
                {data.kyc === 'PENDING'
                  ? 'Sample identity review pending. Refresh after approval.'
                  : 'Verification is required for payments.'}
              </span>
              {data.kyc !== 'PENDING' && (
                <button className="font-bold underline" onClick={() => show(true)}>
                  Verify profile
                </button>
              )}
            </div>
          )}
          {children}
        </main>
      </div>
      {kyc && <Onboarding close={() => show(false)} />}
    </WalletContext.Provider>
  )
}
function Onboarding({ close }: { close: () => void }) {
  const { save, busy, data } = useWallet()
  const [step, setStep] = useState(0),
    [pan, setPan] = useState(''),
    [code, setCode] = useState(''),
    [pose, setPose] = useState(false),
    [pin, setPin] = useState(''),
    [confirm, repeat] = useState(''),
    [provider, pick] = useState<'OCR' | 'DigiLocker'>('DigiLocker')
  const titles = ['Sample PAN', 'Aadhaar OTP preview', 'Selfie check preview', 'Transaction PIN']
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (step < 3) {
      setStep(step + 1)
      return
    }
    if (pin !== confirm) return toast.error('PINs do not match.')
    if (await save({ type: 'kyc', pan: 'TESTP1234A', code: '482910', selfie: true, pin, provider }))
      close()
  }
  return (
    <Dialog
      open
      onClose={close}
      title={titles[step]}
      description={'Step ' + (step + 1) + ' of 4 · Use the supplied test values only.'}
    >
      <form className="stack" onSubmit={submit}>
        {step === 0 && (
          <>
            <label className="field">
              Sample verification method
              <select value={provider} onChange={(e) => pick(e.target.value as typeof provider)}>
                <option>DigiLocker</option>
                <option>OCR</option>
              </select>
            </label>
            <Field
              label="PAN (use TESTP1234A)"
              value={pan}
              maxLength={10}
              required
              pattern="TESTP1234A"
              onChange={(e) => setPan(e.target.value.toUpperCase())}
            />
            <button type="button" className="accent" onClick={() => setPan('TESTP1234A')}>
              {provider === 'OCR' ? 'Simulate PAN scan' : 'Use DigiLocker sample'}
            </button>
          </>
        )}
        {step === 1 && (
          <>
            <p className="notice">Fictional Aadhaar •••• 4829. Use 482910 to simulate verification.</p>
            <Field
              inputMode="numeric"
              required
              label="Sample OTP"
              value={code}
              pattern="482910"
              maxLength={6}
              onChange={(e) => setCode(e.target.value)}
            />
          </>
        )}
        {step === 2 && (
          <>
            <div className="grid justify-items-center gap-3 py-5">
              <ScanFace size={88} className="accent" />
              <p className="text-sm muted">No camera capture or biometric upload.</p>
            </div>
            <Button variant="outline" type="button" onClick={() => setPose(true)}>
              {pose ? (
                <>
                  <Check size={17} />
                  Sample pose checked
                </>
              ) : (
                'Simulate liveness check'
              )}
            </Button>
          </>
        )}
        {step === 3 && (
          <>
            <Pin
              value={pin}
              set={setPin}
              label={data.hasPin ? 'Current transaction PIN' : 'Choose a 4 or 6 digit test PIN'}
            />
            <Pin value={confirm} set={repeat} label="Confirm PIN" />
          </>
        )}
        <div className="line">
          {step > 0 && (
            <Button variant="ghost" type="button" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          <Button className="flex-1" disabled={busy || (step === 2 && !pose)}>
            {step === 3 ? 'Submit for review' : 'Continue'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
export function Pin({
  value,
  set,
  label = 'Transaction PIN',
}: {
  value: string
  set: (s: string) => void
  label?: string
}) {
  return (
    <Field
      required
      autoComplete="off"
      inputMode="numeric"
      type="password"
      maxLength={6}
      pattern="([0-9]{4}|[0-9]{6})"
      label={label}
      value={value}
      onChange={(e) => set(e.target.value)}
    />
  )
}

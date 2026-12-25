'use client'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { ScanLine, Copy } from 'lucide-react'
import {
  methods,
  paise,
  rupees,
  amount as amountRule,
  parseQR,
  upiLink,
  validateRecipient,
  handle,
  type Action,
} from '@/lib/model'
import { useWallet, Pin } from './wallet-shell'
import { Field, QR, message, request } from './shared'
import { Button } from './ui/button'
import { Dialog } from './ui/dialog'
const modes = [
  ['send', 'Send'],
  ['add', 'Add money'],
  ['scan', 'Scan QR'],
  ['receive', 'Receive'],
  ['split', 'Split'],
]
export function Amount({
  value,
  set,
  label = 'Amount (₹)',
}: {
  value: string
  set: (v: string) => void
  label?: string
}) {
  return (
    <Field
      inputMode="decimal"
      placeholder="0.00"
      maxLength={8}
      label={label}
      required
      value={value}
      onChange={(e) => set(e.target.value)}
    />
  )
}
async function checkout(order: Record<string, unknown>, onComplete: () => void) {
  type Checkout = new (options: Record<string, unknown>) => { open: () => void }
  const win = window as unknown as { Razorpay?: Checkout }
  if (!win.Razorpay)
    await new Promise<void>((ok, fail) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => ok()
      script.onerror = () => fail(Error('Checkout script unavailable.'))
      document.head.append(script)
    })
  if (!win.Razorpay) throw Error('Test checkout unavailable.')
  new win.Razorpay({ ...order, name: 'VUPAY Sandbox', handler: onComplete }).open()
}
export function Transfer({ initial }: { initial: string }) {
  const { data: d, save, busy, refresh } = useWallet()
  const [mode, setMode] = useState(initial),
    [method, pick] = useState<(typeof methods)[number]>('UPI'),
    [recipient, setRecipient] = useState(''),
    [label, setLabel] = useState(''),
    [amount, setAmount] = useState(''),
    [pin, setPin] = useState(''),
    [ifsc, setIfsc] = useState(''),
    [count, setCount] = useState('2'),
    [gateway, setGateway] = useState(false),
    [review, setReview] = useState<string | null>(null),
    [loading, setLoading] = useState(false)
  const [contact, setContact] = useState(false)
  const upload = useRef<HTMLInputElement>(null)
  const total = paise(amount),
    people = Number(count)
  const split =
    Number.isInteger(people) &&
    people >= 2 &&
    people <= 50 &&
    amountRule.safeParse(total).success &&
    total >= people * 100
  const each = split ? Math.floor(total / people) : 0
  const qr = upiLink(d.handle, d.name, mode === 'split' ? each : total)
  function change(m: string) {
    setMode(m)
    setRecipient('')
    setLabel('')
    setAmount('')
    setPin('')
    setReview(null)
    setGateway(false)
    pick('UPI')
  }
  async function scan(image?: File) {
    if (!image) return
    try {
      if (image.size > 6e6) throw Error()
      const bitmap = await createImageBitmap(image)
      const canvas = document.createElement('canvas'),
        ratio = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height))
      canvas.width = bitmap.width * ratio
      canvas.height = bitmap.height * ratio
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      bitmap.close()
      const jsQR = (await import('jsqr')).default
      const result = jsQR(
        ctx.getImageData(0, 0, canvas.width, canvas.height).data,
        canvas.width,
        canvas.height,
      )
      const info = parseQR(result?.data ?? '')
      change('send')
      setRecipient(info.recipient)
      setAmount(info.amount)
      toast.success('Review the scanned details before continuing.')
    } catch {
      toast.error('Choose a clear INR UPI QR image up to 6 MB.')
    }
    if (upload.current) upload.current.value = ''
  }
  function transfer(requestId: string): Extract<Action, { type: 'transfer' }> {
    return {
      type: 'transfer',
      method,
      recipient: recipient.trim(),
      ifsc,
      label,
      amount: total,
      pin,
      requestId,
    }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!amountRule.safeParse(total).success)
      return toast.error('Enter ₹1 to ₹50,000 with up to two decimal places.')
    if (mode === 'send' && !validateRecipient(transfer('')))
      return toast.error('Check the recipient details.')
    setReview(crypto.randomUUID())
  }
  async function confirm(e: React.FormEvent) {
    e.preventDefault()
    if (!review || loading || busy) return
    if (gateway) {
      setLoading(true)
      try {
        const order = await request('/api/razorpay/order', { amount: total, pin })
        await checkout(order, () => {
          toast.info('Waiting for the signed capture event. Refresh your balance shortly.')
          void refresh()
        })
        setReview(null)
        setPin('')
      } catch (e) {
        toast.error(message(e))
      } finally {
        setLoading(false)
      }
    } else {
      const ok = await save(
        mode === 'send' ? transfer(review) : { type: 'topup', pin, amount: total, requestId: review },
      )
      if (ok) change(mode)
    }
  }
  const bank = method === 'IMPS' || method === 'NEFT'
  return (
    <>
      <div className="tabs">
        {modes.map(([key, title]) => (
          <button key={key} aria-pressed={mode === key} onClick={() => change(key)}>
            {title}
          </button>
        ))}
      </div>
      <div className="duo items-start">
        <section className="panel pad stack">
          {mode === 'send' || mode === 'add' ? (
            <form onSubmit={submit} className="stack">
              <h2 className="subhead">{mode === 'send' ? 'Send money' : 'Add money'}</h2>
              {mode === 'send' ? (
                <>
                  <label className="field">
                    Payment method
                    <select
                      value={method}
                      onChange={(e) => {
                        pick(e.target.value as typeof method)
                        setRecipient('')
                        setIfsc('')
                        setLabel('')
                      }}
                    >
                      {methods.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                  <Field
                    required
                    label={
                      bank ? 'Sample bank account number' : method === 'UPI' ? 'UPI ID' : 'Mobile number'
                    }
                    value={recipient}
                    maxLength={bank ? 18 : method === 'Mobile' ? 10 : 97}
                    onChange={(e) => {
                      setRecipient(e.target.value)
                      setLabel('')
                    }}
                    placeholder={method === 'UPI' ? 'asha@vupay' : 'Use a test number'}
                  />
                  {bank && (
                    <Field
                      label="IFSC"
                      required
                      value={ifsc}
                      onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                      maxLength={11}
                    />
                  )}
                  <Field
                    label="Payment note (optional)"
                    value={label}
                    maxLength={40}
                    onChange={(e) => setLabel(e.target.value)}
                  />
                </>
              ) : (
                <>
                  <p className="muted">
                    Add funds to your sample balance. Only test payments are supported.
                  </p>
                  {d.gateway && (
                    <label className="field">
                      Funding method
                      <select
                        value={gateway ? 'razorpay' : 'sandbox'}
                        onChange={(e) => setGateway(e.target.value === 'razorpay')}
                      >
                        <option value="sandbox">Simulated deposit</option>
                        <option value="razorpay">Razorpay test checkout</option>
                      </select>
                    </label>
                  )}
                </>
              )}
              <Amount value={amount} set={setAmount} />
              <div className="flex flex-wrap gap-2">
                {[250, 500, 1000].map((v) => (
                  <Button
                    key={v}
                    variant="outline"
                    size="sm"
                    type="button"
                    onClick={() => setAmount(String(v))}
                  >
                    ₹{v}
                  </Button>
                ))}
              </div>
              <Button>Review {mode === 'send' ? 'transfer' : 'deposit'}</Button>
            </form>
          ) : mode === 'scan' ? (
            <>
              <ScanLine className="accent" size={52} />
              <h2 className="subhead">Scan a UPI QR code</h2>
              <p className="muted">
                Take a photo or select a QR image. Decoding happens on this device.
              </p>
              <input
                ref={upload}
                aria-label="QR image"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="text-sm max-w-full"
                onChange={(e) => scan(e.target.files?.[0])}
              />
              <Button
                onClick={() => {
                  upload.current?.setAttribute('capture', 'environment')
                  upload.current?.click()
                  upload.current?.removeAttribute('capture')
                }}
              >
                Use camera
              </Button>
            </>
          ) : (
            <>
              <h2 className="subhead">{mode === 'split' ? 'Split a bill' : 'Receive by QR'}</h2>
              <Amount
                label={mode === 'split' ? 'Total bill (₹)' : 'Requested amount (₹, optional)'}
                value={amount}
                set={setAmount}
              />
              {mode === 'split' && (
                <Field
                  type="number"
                  min="2"
                  max="50"
                  label="People including you"
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                />
              )}
              {mode === 'split' && !split ? (
                <p className="muted">
                  Enter a total of up to ₹50,000 with at least ₹1 per person for 2–50 people.
                </p>
              ) : mode === 'receive' && amount && !amountRule.safeParse(total).success ? (
                <p>Enter ₹1 to ₹50,000.</p>
              ) : (
                <>
                  {mode === 'split' && (
                    <p>
                      Each friend owes <b className="accent">{rupees(each)}</b>. Your share is{' '}
                      {rupees(total - each * (people - 1))}.
                    </p>
                  )}
                  <div className="mx-auto">
                    <QR text={qr} label="Personal sandbox UPI QR" />
                  </div>
                  <p className="text-center text-sm">{d.handle}</p>
                  <Button
                    variant="outline"
                    onClick={() =>
                      navigator.clipboard
                        .writeText(qr)
                        .then(() => toast.success('Test UPI intent copied.'))
                        .catch(() => toast.error('Clipboard unavailable.'))
                    }
                  >
                    <Copy size={17} />
                    Copy test UPI intent
                  </Button>
                  <p className="muted text-sm">
                    Use this QR only inside the sandbox. Your sample address is not a registered bank
                    VPA.
                  </p>
                </>
              )}
            </>
          )}
        </section>
        <aside className="stack">
          <div className="panel pad stack">
            <small>Available balance</small>
            <h2 className="text-3xl font-bold">{rupees(d.balance)}</h2>
            <p className="muted text-sm">
              External transfers are simulated. Transfers to another VUPAY sandbox profile update both
              test balances.
            </p>
          </div>
          {mode === 'send' && (
            <section className="panel pad">
              <div className="line">
                <h2 className="subhead">Contacts</h2>
                <button className="accent font-bold" onClick={() => setContact(true)}>
                  + Add
                </button>
              </div>
              {d.contacts.map((c) => (
                <button
                  key={c.handle}
                  className="line listrow w-full"
                  onClick={() => {
                    pick('UPI')
                    setRecipient(c.handle)
                    setLabel(c.name)
                  }}
                >
                  {c.name}
                  <small>{c.handle}</small>
                </button>
              ))}
            </section>
          )}
        </aside>
      </div>
      <Dialog
        open={!!review}
        onClose={() => {
          setReview(null)
          setPin('')
        }}
        title={mode === 'send' ? 'Confirm transfer' : 'Confirm deposit'}
        description="This changes your sandbox balance only."
      >
        <form className="stack" onSubmit={confirm}>
          <h3 className="text-3xl font-bold">{rupees(total)}</h3>
          <p className="break-all">
            {mode === 'send'
              ? method + ' · ' + recipient + ' ' + ifsc
              : gateway
                ? 'Razorpay test checkout'
                : 'Simulated wallet top-up'}
          </p>
          <Pin value={pin} set={setPin} />
          <Button disabled={busy || loading}>Confirm {mode === 'send' ? 'transfer' : 'deposit'}</Button>
        </form>
      </Dialog>
      <Dialog
        open={contact}
        title="Save a contact"
        description="Use a test UPI address."
        onClose={() => setContact(false)}
      >
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault()
            const form = new FormData(e.currentTarget)
            const parsed = handle.safeParse(form.get('handle'))
            if (!parsed.success) return toast.error('Check the UPI ID.')
            if (await save({ type: 'contact', name: String(form.get('name')), handle: parsed.data }))
              setContact(false)
          }}
        >
          <Field name="name" label="Name" minLength={2} maxLength={36} required />
          <Field name="handle" label="UPI ID" required />
          <Button disabled={busy}>Save contact</Button>
        </form>
      </Dialog>
    </>
  )
}

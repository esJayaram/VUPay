'use client'
import { useState } from 'react'
import { billTypes, paise, rupees } from '@/lib/model'
import { useWallet, Pin } from './wallet-shell'
import { Button } from './ui/button'
import { Dialog } from './ui/dialog'
import { Field } from './shared'
import { Amount } from './transfer'
import { toast } from 'sonner'
const providers = [
  ['Jio', 'Airtel', 'Vi'],
  ['Airtel', 'Jio', 'Vi'],
  ['TANGEDCO', 'BESCOM', 'Tata Power'],
  ['Chennai Metro Water', 'BWSSB'],
  ['Tata Play', 'Dish TV'],
  ['ACT', 'Airtel Xstream'],
  ['HDFC Bank', 'ICICI Bank'],
]
export function Bills() {
  const { save, busy } = useWallet()
  const [index, pick] = useState(0),
    [provider, setProvider] = useState(providers[0][0]),
    [account, setAccount] = useState(''),
    [value, set] = useState(''),
    [pin, setPin] = useState(''),
    [id, review] = useState('')
  const service = billTypes[index],
    amount = paise(value)
  return (
    <>
      <div className="tabs">
        {billTypes.map((t, i) => (
          <button
            key={t}
            aria-pressed={index === i}
            onClick={() => {
              pick(i)
              setProvider(providers[i][0])
              setAccount('')
              set('')
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <form
        className="panel pad stack max-w-xl"
        onSubmit={(e) => {
          e.preventDefault()
          if (amount < 100 || amount > 5000000) return toast.error('Enter ₹1 to ₹50,000.')
          review(crypto.randomUUID())
        }}
      >
        <h2 className="subhead">{service}</h2>
        <p className="muted text-sm">Sample BBPS flow. Enter a fictional account reference.</p>
        <label className="field">
          Biller
          <select value={provider} onChange={(e) => setProvider(e.target.value)}>
            {providers[index].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <Field
          required
          label={
            index < 2 ? 'Sample mobile number' : index === 6 ? 'Vehicle registration' : 'Consumer ID'
          }
          value={account}
          pattern={index < 2 ? '[6-9][0-9]{9}' : '[a-zA-Z0-9]{5,24}'}
          onChange={(e) => setAccount(e.target.value)}
        />
        <Amount value={value} set={set} />
        <Button>Review bill</Button>
      </form>
      <Dialog
        open={!!id}
        onClose={() => {
          review('')
          setPin('')
        }}
        title="Review bill"
        description={provider + ' · ' + service + ' · ' + account}
      >
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault()
            if (await save({ type: 'bill', service, provider, account, amount, pin, requestId: id })) {
              review('')
              set('')
              setAccount('')
              setPin('')
            }
          }}
        >
          <Pin value={pin} set={setPin} />
          <Button disabled={busy}>Pay {rupees(amount)} in sandbox</Button>
        </form>
      </Dialog>
    </>
  )
}

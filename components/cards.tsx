'use client'
import { useState } from 'react'
import { VCard } from './card'
import { Pin, useWallet } from './wallet-shell'
import { Switch } from './ui/switch'
import { Button } from './ui/button'
import { type CardData, rupees } from '@/lib/model'
import { toast } from 'sonner'
export function Cards() {
  const { data } = useWallet()
  const [index, set] = useState(0)
  return (
    <>
      <div className="tabs">
        {data.cards.map((c, i) => (
          <button key={c.id} aria-pressed={i === index} onClick={() => set(i)}>
            {c.physical ? 'Physical Visa' : 'Virtual RuPay'}
          </button>
        ))}
      </div>
      {data.cards[index] && (
        <Controls key={JSON.stringify(data.cards[index])} current={data.cards[index]} />
      )}
    </>
  )
}
function Controls({ current }: { current: CardData }) {
  const { data, save, busy } = useWallet()
  const [card, set] = useState(current),
    [pin, setPin] = useState(''),
    [reset, toggle] = useState(false),
    [newPin, setNew] = useState(''),
    [confirm, repeat] = useState('')
  return (
    <div className="duo items-start">
      <div className="stack">
        <div className="panel cardview">
          <VCard {...card} name={data.name} />
        </div>
        <p className="muted text-sm">
          Sample card •••• {card.last4} · {current.frozen ? 'Frozen' : 'Active'}. Controls are stored on
          your test profile.
        </p>
      </div>
      <form
        className="panel pad stack"
        onSubmit={async (e) => {
          e.preventDefault()
          if (reset && newPin !== confirm) return toast.error('Check the new card PIN.')
          const { id, frozen, online, international, contactless, spendLimit } = card
          if (
            await save({
              type: 'card',
              id,
              frozen,
              online,
              international,
              contactless,
              spendLimit,
              pin,
              ...(reset ? { newPin } : {}),
            })
          ) {
            setPin('')
            setNew('')
            repeat('')
            toggle(false)
          }
        }}
      >
        <h2 className="subhead">Card controls</h2>
        {(
          [
            ['frozen', 'Freeze card'],
            ['online', 'Online payments'],
            ['international', 'International use'],
            ['contactless', 'Contactless payments'],
          ] as const
        ).map(([key, label]) => (
          <Switch
            key={key}
            label={label}
            checked={card[key]}
            change={(value) => set({ ...card, [key]: value })}
          />
        ))}
        <label className="field">
          <span className="line">
            Spending limit <b>{rupees(card.spendLimit)}</b>
          </span>
          <input
            type="range"
            min="10000"
            max="5000000"
            step="10000"
            value={card.spendLimit}
            onChange={(e) => set({ ...card, spendLimit: Number(e.target.value) })}
          />
        </label>
        <button type="button" className="accent text-left font-bold" onClick={() => toggle(!reset)}>
          {reset ? 'Cancel PIN reset' : 'Reset card PIN'}
        </button>
        {reset && (
          <>
            <Pin value={newPin} set={setNew} label="New card PIN" />
            <Pin value={confirm} set={repeat} label="Repeat new PIN" />
          </>
        )}
        <Pin value={pin} set={setPin} />
        <Button disabled={busy}>Save controls</Button>
      </form>
    </div>
  )
}

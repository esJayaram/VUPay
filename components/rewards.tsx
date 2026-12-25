'use client'
import { useState } from 'react'
import { Gift, Copy, Coins } from 'lucide-react'
import { useWallet } from './wallet-shell'
import { Button } from './ui/button'
import { toast } from 'sonner'
export function Rewards() {
  const { data, save, busy } = useWallet()
  const pending = data.rewards.filter((r) => !r.claimedAt)
  const coins = data.rewards.reduce((n, r) => n + r.coins, 0)
  return (
    <>
      <div className="duo items-start">
        <div className="panel pad stack">
          <Coins className="accent" size={34} />
          <h2 className="text-3xl font-extrabold">{coins} VUPAY Coins</h2>
          <p className="muted text-sm">Test rewards have no cash value.</p>
          {pending.map((r) => (
            <Scratch
              key={r.id}
              disabled={busy}
              label={r.reason}
              claim={() => save({ type: 'claim', id: r.id })}
            />
          ))}
        </div>
        <div className="panel pad stack">
          <Gift size={34} className="accent" />
          <h2 className="subhead">Invite a friend</h2>
          <p>Earn 50 sample coins when a referred profile completes verification.</p>
          <p className="break-all muted text-sm">vupay.in/invite?code={data.invite}</p>
          <Button
            variant="outline"
            onClick={() =>
              navigator.clipboard
                .writeText(location.origin + '/invite?code=' + data.invite)
                .then(() => toast.success('Invite link copied.'))
                .catch(() => toast.error('Clipboard unavailable.'))
            }
          >
            <Copy size={16} />
            Copy invite link
          </Button>
        </div>
      </div>
      <div className="panel pad">
        <h2 className="subhead">Coins ledger</h2>
        {coins ? (
          data.rewards
            .filter((r) => r.claimedAt)
            .map((r) => (
              <div key={r.id} className="line listrow">
                <span>
                  {r.reason}
                  <small className="block">
                    {new Date(r.claimedAt!).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                  </small>
                </span>
                <b className="accent">+{r.coins}</b>
              </div>
            ))
        ) : (
          <p className="muted mt-3">Your claimed rewards will appear here.</p>
        )}
      </div>
    </>
  )
}
function Scratch({
  label,
  claim,
  disabled,
}: {
  label: string
  claim: () => Promise<boolean>
  disabled: boolean
}) {
  const [progress, set] = useState(0)
  return (
    <button
      className="scratch"
      disabled={disabled}
      onPointerMove={(e) => {
        if (e.buttons === 1) set(Math.min(100, progress + 3))
      }}
      onClick={async () => {
        set(100)
        if (!(await claim())) set(0)
      }}
    >
      <span style={{ width: 100 - progress + '%' }} />
      <strong>{label}</strong>
      <small>Scratch or tap to reveal</small>
    </button>
  )
}

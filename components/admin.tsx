'use client'
import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import Link from 'next/link'
import { rupees, type Ops } from '@/lib/model'
import { Logo, Theme, request, message } from './shared'
import { Button } from './ui/button'
import { Dialog } from './ui/dialog'
import { RefreshCw } from 'lucide-react'
export function Admin() {
  const [data, set] = useState<Ops>(),
    [error, fail] = useState(''),
    [busy, wait] = useState(false),
    [choice, choose] = useState<{ id: string; type: string; label: string } | null>(null)
  async function load() {
    try {
      set(await request<Ops>('/api/admin'))
      fail('')
    } catch (e) {
      fail(message(e))
    }
  }
  useEffect(() => {
    void load()
  }, [])
  async function apply() {
    if (!choice || busy) return
    wait(true)
    try {
      await request('/api/admin', { type: choice.type, id: choice.id })
      toast.success('Decision recorded.')
      choose(null)
      await load()
    } catch (e) {
      toast.error(message(e))
    } finally {
      wait(false)
    }
  }
  function action(id: string, type: string, label: string) {
    return (
      <Button
        size="sm"
        variant={['reject', 'reverse', 'suspend'].includes(type) ? 'outline' : 'default'}
        onClick={() => choose({ id, type, label })}
      >
        {label}
      </Button>
    )
  }
  return (
    <main id="main" className="wrap pb-16 stack">
      <header className="navrow">
        <Logo />
        <div className="flex items-center gap-4">
          <Link href="/dashboard">Wallet</Link>
          <Theme />
        </div>
      </header>
      <div className="line">
        <h1 className="page-title">Sandbox operations</h1>
        <Button size="icon" variant="outline" aria-label="Refresh" onClick={load}>
          <RefreshCw size={19} />
        </Button>
      </div>
      {error ? (
        <p className="loss" role="alert">
          {error}
        </p>
      ) : !data ? (
        <div className="skeleton h-64" />
      ) : (
        <>
          <div className="metrics">
            {[
              ['Database', data.health.database + ' ms'],
              ['Redis', data.health.redis + ' ms'],
              ['Transactions', data.health.volume],
              ['KYC queue', data.docs.length],
            ].map(([label, value]) => (
              <div className="panel p-5" key={label}>
                <small>{label}</small>
                <h2 className="text-2xl font-bold">{value}</h2>
              </div>
            ))}
          </div>
          <section className="panel pad">
            <h2 className="subhead">KYC review</h2>
            {!data.docs.length && <p className="muted mt-4">No pending applications.</p>}
            {data.docs.map((d) => (
              <div key={d.id} className="line listrow flex-wrap">
                <span className="flex-1">
                  {d.name} · {d.provider} sample
                </span>
                {action(d.id, 'approve', 'Approve')}
                {action(d.id, 'reject', 'Reject')}
              </div>
            ))}
          </section>
          <section className="panel pad">
            <h2 className="subhead">Flagged transactions</h2>
            {!data.flags.length && <p className="muted mt-4">No flagged transfers.</p>}
            {data.flags.map((t) => (
              <div key={t.id} className="line listrow flex-wrap">
                <span className="flex-1 min-w-40">
                  {t.label} · {rupees(t.amount)}
                  <small className="block">{t.risk}</small>
                </span>
                {t.status === 'HELD' ? (
                  <>
                    {action(t.id, 'clear', 'Release')}
                    {action(t.id, 'reverse', 'Refund')}
                  </>
                ) : (
                  <span>{t.status}</span>
                )}
              </div>
            ))}
          </section>
          <section className="panel pad">
            <h2 className="subhead">User management</h2>
            {data.users.map((u) => (
              <div key={u.id} className="line listrow flex-wrap">
                <span className="flex-1">
                  {u.name}
                  <small className="block">{u.handle}</small>
                </span>
                <small>{u.kyc}</small>
                {action(u.id, u.suspended ? 'restore' : 'suspend', u.suspended ? 'Restore' : 'Suspend')}
              </div>
            ))}
          </section>
        </>
      )}
      <Dialog
        title={choice?.label + ' this record?'}
        description={'This sandbox decision will be recorded in the audit log. Reference ' + choice?.id}
        open={!!choice}
        onClose={() => choose(null)}
      >
        <Button disabled={busy} onClick={apply}>
          Confirm decision
        </Button>
      </Dialog>
    </main>
  )
}

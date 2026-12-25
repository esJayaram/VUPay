'use client'
import { useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Landmark,
  Plus,
  ReceiptText,
  ScanLine,
  Search,
  Send,
} from 'lucide-react'
import Link from 'next/link'
import { rupees, type Activity } from '@/lib/model'
import { useWallet } from './wallet-shell'
import { Dialog } from './ui/dialog'
const actions = [
  ['Send money', 'transfer', Send],
  ['Add money', 'transfer?mode=add', Plus],
  ['Scan QR', 'transfer?mode=scan', ScanLine],
  ['Pay bills', 'bills', ReceiptText],
] as const
export function Overview() {
  const { data: d } = useWallet()
  const [hide, mask] = useState(false),
    [filter, setFilter] = useState('All'),
    [search, setSearch] = useState(''),
    [selected, choose] = useState<Activity | null>(null)
  const rows = d.activity.filter(
    (a) =>
      (filter === 'All' || (filter === 'Received' ? a.amount > 0 : a.amount < 0)) &&
      [a.label, a.category, a.id, a.kind].join(' ').toLowerCase().includes(search.toLowerCase()),
  )
  const total = Object.values(d.spending).reduce((n, v) => n + v, 0)
  return (
    <>
      <div className="duo">
        <div className="panel pad balance">
          <div className="line">
            <span>Wallet balance</span>
            <button
              className="iconbtn"
              aria-label={hide ? 'Show balance' : 'Hide balance'}
              onClick={() => mask(!hide)}
            >
              {hide ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <h2>{hide ? '••••••' : rupees(d.balance)}</h2>
          <div className="line flex-wrap text-sm mt-6">
            <span>{d.handle}</span>
            <Link className="font-bold flex gap-1 items-center" href="/dashboard/transfer?mode=receive">
              Receive <ArrowDownLeft size={16} />
            </Link>
          </div>
        </div>
        <div className="panel pad">
          <h2 className="subhead">Linked accounts</h2>
          {d.banks.map((b) => (
            <div className="line listrow" key={b.last4}>
              <Landmark className="accent" size={21} />
              <span className="flex-1">{b.name}</span>
              <span>•••• {b.last4}</span>
            </div>
          ))}
          <p className="muted text-xs mt-4">Sample bank account · Sandbox only</p>
        </div>
      </div>
      <div className="quick">
        {actions.map(([name, part, Icon]) => (
          <Link key={name} href={'/dashboard/' + part} className="panel">
            <Icon className="accent" size={22} />
            {name}
          </Link>
        ))}
      </div>
      {total >= d.budget * 0.8 && (
        <Link href="/dashboard/analytics" className="notice">
          You’ve used {Math.floor((total / d.budget) * 100)}% of your monthly budget. View spending ↗
        </Link>
      )}
      <div className="panel pad">
        <div className="line flex-wrap mb-4">
          <h2 className="subhead">Recent activity</h2>
          <div className="flex flex-wrap gap-2">
            <label className="relative flex items-center flex-1">
              <Search size={16} className="absolute left-3 muted" />
              <input
                className="input"
                style={{ paddingLeft: 36 }}
                type="search"
                aria-label="Search transactions"
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <select
              aria-label="Filter transactions"
              className="input"
              style={{ width: 'auto' }}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {['All', 'Sent', 'Received'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>
        {!rows.length && <p className="muted py-8">No matching transactions.</p>}
        {rows.map((a) => (
          <button key={a.id} className="line listrow w-full text-left" onClick={() => choose(a)}>
            <span className="avatar">
              {a.amount > 0 ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
            </span>
            <span className="flex-1 min-w-0">
              <b className="block truncate">{a.label}</b>
              <small>
                {a.status === 'POSTED' ? a.kind : a.status} ·{' '}
                {new Date(a.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  timeZone: 'Asia/Kolkata',
                })}
              </small>
            </span>
            <b className={a.amount > 0 ? 'accent' : ''}>
              {a.amount > 0 ? '+' : ''}
              {rupees(a.amount)}
            </b>
          </button>
        ))}
      </div>
      <Dialog
        open={!!selected}
        title="Transaction details"
        description="Sample receipt for your records."
        onClose={() => choose(null)}
      >
        {selected && (
          <div className="stack">
            <h3 className="text-3xl font-bold">{rupees(selected.amount)}</h3>
            <p>
              {selected.label} · {selected.status}
            </p>
            <p>
              {new Date(selected.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
            </p>
            <p className="muted break-all">Reference {selected.id}</p>
          </div>
        )}
      </Dialog>
    </>
  )
}

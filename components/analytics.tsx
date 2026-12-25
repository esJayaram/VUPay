'use client'
import { useState } from 'react'
import { PieChart, Pie, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useWallet } from './wallet-shell'
import { paise, rupees } from '@/lib/model'
import { Amount } from './transfer'
import { Button } from './ui/button'
const colors = ['#25d4a1', '#19bedc', '#a891ff', '#ffaf5b', '#ff749d', '#8bafff']
export function Analytics() {
  const { data, save, busy } = useWallet()
  const [value, set] = useState(String(data.budget / 100))
  const chart = Object.entries(data.spending)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
  const total = chart.reduce((sum, item) => sum + item.value, 0)
  const percent = Math.floor((total / data.budget) * 100)
  return (
    <div className="duo items-start">
      <section className="panel pad stack">
        <h2 className="subhead">Spending this month</h2>
        {chart.length ? (
          <>
            <div style={{ height: 235 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chart}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={64}
                    outerRadius={99}
                    isAnimationActive={false}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {chart.map((v, i) => (
                      <Cell key={v.name} fill={colors[i % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(n) => rupees(Number(n))}
                    contentStyle={{ borderRadius: 14, border: 0 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {chart.map(({ name, value }, i) => (
              <div key={name} className="line">
                <span className="flex items-center gap-2">
                  <span
                    className="size-3 rounded-full"
                    style={{ background: colors[i % colors.length] }}
                  />
                  {name}
                </span>
                <b>{rupees(value)}</b>
              </div>
            ))}
          </>
        ) : (
          <p className="muted">Posted payments will appear here.</p>
        )}
      </section>
      <form
        className="panel pad stack"
        onSubmit={(e) => {
          e.preventDefault()
          void save({ type: 'budget', amount: paise(value) })
        }}
      >
        <h2 className="subhead">Monthly budget</h2>
        <p className="text-3xl font-bold">
          {rupees(total)} <small className="text-sm">of {rupees(data.budget)}</small>
        </p>
        <progress max={100} value={Math.min(100, percent)} aria-label="Monthly budget used" />
        <p role="status" className={percent >= 80 ? 'loss' : 'muted'}>
          {percent >= 100 ? 'Budget reached. ' : percent >= 80 ? 'Approaching your budget. ' : ''}
          {percent}% used this month.
        </p>
        <Amount label="New monthly budget (₹)" value={value} set={set} />
        <Button disabled={busy}>Update budget</Button>
      </form>
    </div>
  )
}

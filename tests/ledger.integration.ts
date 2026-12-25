import 'dotenv/config'
import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { db } from '../lib/server/db'
import { capture, post, resolveHold } from '../lib/server/ledger'
import { digest, seal } from '../lib/server/crypto'
if (
  process.env.TEST_DATABASE !== 'disposable' ||
  new URL(process.env.DATABASE_URL!).hostname !== '127.0.0.1'
)
  throw Error('Use a disposable local database with TEST_DATABASE=disposable.')
after(() => db().$disconnect())
test('serializes retries, prevents overdrafts, refunds a hold once and matches captured orders', async () => {
  const key = randomUUID()
  const u = await db().user.create({
    data: {
      name: 'Test',
      handle: key + '@vupay',
      invite: key,
      phoneKey: digest(key),
      phoneCipher: seal('test', key),
      wallet: { create: {} },
    },
    include: { wallet: true },
  })
  const id = u.wallet!.id
  const balance = async () => Number((await db().wallet.findUniqueOrThrow({ where: { id } })).balance)
  const deposit = {
    requestKey: key,
    fingerprint: digest(key),
    fromId: 'clearing',
    toId: id,
    amount: 20000,
    label: 'Fixture',
    category: 'Deposit',
    kind: 'Test',
  }
  const apply = (m: typeof deposit & { risk?: string }) => db().$transaction((tx) => post(tx, m))
  await Promise.all([apply(deposit), apply(deposit)])
  assert.equal(await balance(), 20000)
  await assert.rejects(apply({ ...deposit, fingerprint: 'changed' }))
  const spend = { ...deposit, fromId: id, toId: 'clearing', amount: 14000 }
  const attempts = await Promise.allSettled([
    apply({ ...spend, requestKey: randomUUID() }),
    apply({ ...spend, requestKey: randomUUID() }),
  ])
  assert.equal(attempts.filter((v) => v.status === 'fulfilled').length, 1)
  assert.equal(await balance(), 6000)
  const hold = await apply({
    ...spend,
    amount: 5000,
    toId: 'reserve',
    risk: 'Review',
    requestKey: randomUUID(),
  })
  assert.equal(await balance(), 1000)
  await db().$transaction((tx) => resolveHold(tx, hold.id, true))
  await assert.rejects(db().$transaction((tx) => resolveHold(tx, hold.id, true)))
  assert.equal(await balance(), 6000)
  const order = await db().gatewayOrder.create({
    data: { id: 'order_' + key, userId: u.id, amount: 600 },
  })
  await assert.rejects(capture(order.id, 'pay_' + key, 601))
  await Promise.all([capture(order.id, 'pay_' + key, 600), capture(order.id, 'pay_' + key, 600)])
  assert.equal(await balance(), 6600)
  await assert.rejects(db().transaction.create({ data: { ...deposit, requestKey: randomUUID() } }))
  const totals = await db().posting.aggregate({ _sum: { delta: true } })
  assert.equal(totals._sum.delta, 0)
})

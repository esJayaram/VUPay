import type { Prisma } from '@prisma/client'
import { db, Problem } from './db'
import { digest } from './crypto'
type Tx = Prisma.TransactionClient
type Movement = {
  fromId: string
  toId: string
  amount: number
  requestKey: string
  label: string
  category: string
  kind: string
  fingerprint: string
  risk?: string
}

// Acquiring both wallets in a stable order serializes opposing transfers.
// A PostgreSQL trigger applies each signed posting and checks the pair on commit.
export async function post(tx: Tx, m: Movement) {
  if (!Number.isSafeInteger(m.amount) || m.amount <= 0 || m.fromId === m.toId)
    throw new Problem('Choose another recipient and a valid amount.')
  await tx.$queryRaw`SELECT id FROM "Wallet" WHERE id IN (${m.fromId},${m.toId}) ORDER BY id FOR UPDATE`
  const previous = await tx.transaction.findUnique({ where: { requestKey: m.requestKey } })
  if (previous) {
    if (previous.fingerprint !== m.fingerprint)
      throw new Problem('This request ID has already been used.', 409)
    return previous
  }
  const source = await tx.wallet.findUniqueOrThrow({ where: { id: m.fromId } })
  const dest = await tx.wallet.findUniqueOrThrow({ where: { id: m.toId } })
  if (source.userId && source.balance < BigInt(m.amount))
    throw new Problem('Insufficient wallet balance.')
  if (dest.userId && dest.balance + BigInt(m.amount) > 100000000n)
    throw new Problem('This exceeds the sandbox balance limit.')
  return tx.transaction.create({
    data: {
      ...m,
      status: m.risk ? 'HELD' : 'POSTED',
      entries: {
        create: [
          { walletId: m.fromId, delta: -m.amount },
          { walletId: m.toId, delta: m.amount },
        ],
      },
    },
  })
}
export async function capture(orderId: string, paymentId: string, amount: number) {
  return db().$transaction(async (tx) => {
    const order = await tx.gatewayOrder.findUnique({
      where: { id: orderId },
      include: { user: { include: { wallet: true } } },
    })
    if (!order?.user.wallet || amount !== order.amount)
      throw new Problem('Unknown or mismatched order.', 409)
    const locked = await tx.gatewayOrder.updateMany({
      where: { id: orderId, paymentId: null },
      data: { paymentId },
    })
    if (!locked.count) {
      const current = await tx.gatewayOrder.findUniqueOrThrow({ where: { id: orderId } })
      if (current.paymentId !== paymentId) throw new Problem('Unexpected second payment.', 409)
      return { duplicate: true }
    }
    await post(tx, {
      fromId: 'clearing',
      toId: order.user.wallet.id,
      amount,
      requestKey: 'gateway:' + orderId,
      fingerprint: digest(paymentId),
      label: 'Razorpay test deposit',
      category: 'Deposit',
      kind: 'Razorpay',
    })
    return { received: true }
  })
}
export async function resolveHold(tx: Tx, id: string, reverse: boolean) {
  const changed = await tx.transaction.updateMany({
    where: { id, status: 'HELD', toId: 'reserve' },
    data: { status: reverse ? 'REVERSED' : 'POSTED' },
  })
  if (!changed.count) throw new Problem('This transfer is no longer pending.', 409)
  const item = await tx.transaction.findUniqueOrThrow({ where: { id } })
  await post(tx, {
    fromId: 'reserve',
    toId: reverse ? item.fromId : 'clearing',
    amount: item.amount,
    requestKey: 'resolve:' + id,
    fingerprint: digest(id),
    label: reverse ? 'Hold released' : 'Reviewed payment',
    kind: 'Review',
    category: 'Adjustment',
  })
}

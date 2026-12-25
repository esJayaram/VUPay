import { actions, validateRecipient, type Profile } from '../model'
import { actor } from './auth'
import { db, Problem, throttle } from './db'
import { digest, hashPin, matches, seal } from './crypto'
import { post } from './ledger'
import { bbps, gateway, identity } from './providers'
export async function profile(): Promise<Profile> {
  const u = await actor()
  const id = u.wallet.id
  const now = new Date(Date.now() + 19800000)
  const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) - 19800000)
  const [user, rows, groups] = await Promise.all([
    db().user.findUniqueOrThrow({
      where: { id: u.id },
      include: {
        cards: { orderBy: { physical: 'asc' } },
        banks: true,
        beneficiaries: true,
        rewards: { orderBy: { createdAt: 'desc' } },
      },
    }),
    db().transaction.findMany({
      where: { OR: [{ fromId: id }, { toId: id }] },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    db().transaction.groupBy({
      by: ['category'],
      where: { fromId: id, status: 'POSTED', createdAt: { gte: first } },
      _sum: { amount: true },
    }),
  ])
  return {
    name: user.name,
    handle: user.handle,
    invite: user.invite,
    admin: user.role === 'ADMIN',
    budget: user.budget,
    balance: Number(u.wallet.balance),
    kyc: user.kyc,
    hasPin: !!user.pinHash,
    gateway: !!gateway(),
    cards: user.cards.map(({ pinHash, userId, ...c }) => c),
    banks: user.banks.map(({ name, last4 }) => ({ name, last4 })),
    contacts: user.beneficiaries.map(({ name, handle }) => ({ name, handle })),
    rewards: user.rewards.map((r) => ({
      id: r.id,
      reason: r.reason,
      coins: r.claimedAt ? r.coins : 0,
      claimedAt: r.claimedAt?.toISOString() ?? null,
    })),
    spending: Object.fromEntries(groups.map((g) => [g.category, g._sum.amount || 0])),
    activity: rows.map((r) => ({
      id: r.id,
      amount: r.amount * (r.fromId === id ? -1 : 1),
      category: r.category,
      kind: r.kind,
      label: r.label,
      createdAt: r.createdAt.toISOString(),
      status: r.status,
    })),
  }
}
export async function checkPin(u: Awaited<ReturnType<typeof actor>>, pin: string) {
  await throttle('pin:' + u.id, 12, 600)
  if (!u.pinHash || !(await matches(pin, u.pinHash)))
    throw new Problem('Check your transaction PIN.', 403)
}
export async function execute(input: unknown) {
  const u = await actor(),
    a = actions.parse(input)
  await throttle('actions:' + u.id, 60, 60)
  if ('pin' in a && (a.type !== 'kyc' || u.pinHash)) await checkPin(u, a.pin)
  if (a.type === 'transfer' && !validateRecipient(a)) throw new Problem('Check the recipient or IFSC.')
  if (a.type === 'bill') await bbps.validate(a.service, a.provider, a.account)
  const proof = a.type === 'kyc' ? await identity[a.provider].verify(a) : undefined
  const pinHash =
    a.type === 'kyc' && !u.pinHash
      ? await hashPin(a.pin)
      : a.type === 'card' && a.newPin
        ? await hashPin(a.newPin)
        : undefined
  return db().$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "User" WHERE id=${u.id} FOR UPDATE`
    const user = await tx.user.findUniqueOrThrow({ where: { id: u.id } })
    if (user.suspended || user.version !== u.version) throw new Problem('Please sign in again.', 401)
    if (a.type === 'kyc' && proof) {
      if (!['NEW', 'REJECTED'].includes(user.kyc))
        throw new Problem('You already submitted verification.')
      await tx.user.update({
        where: { id: u.id },
        data: {
          kyc: 'PENDING',
          pinHash,
          documents: { create: { encryptedRef: seal(proof.reference, u.id), provider: a.provider } },
        },
      })
      return { message: 'Sample identity submitted for review.' }
    }
    if (a.type === 'budget') await tx.user.update({ where: { id: u.id }, data: { budget: a.amount } })
    if (a.type === 'contact')
      await tx.beneficiary.upsert({
        where: { userId_handle: { userId: u.id, handle: a.handle } },
        create: { userId: u.id, handle: a.handle, name: a.name },
        update: { name: a.name },
      })
    if (a.type === 'claim') {
      const reward = await tx.reward.updateMany({
        where: { id: a.id, userId: u.id, claimedAt: null },
        data: { claimedAt: new Date() },
      })
      if (!reward.count) throw new Problem('This reward has already been claimed.', 409)
      return { message: 'Coins added to your rewards balance.' }
    }
    if (a.type === 'card') {
      const { pin, newPin, type, id, ...settings } = a
      const changed = await tx.card.updateMany({
        where: { id, userId: u.id },
        data: { ...settings, pinHash },
      })
      if (!changed.count) throw new Problem('Card unavailable.', 404)
      await tx.audit.create({
        data: { actorId: u.id, target: id, action: newPin ? 'CARD_PIN_RESET' : 'CARD_CONTROLS' },
      })
    }
    if (a.type === 'transfer' || a.type === 'topup' || a.type === 'bill') {
      if (user.kyc !== 'APPROVED') throw new Problem('Complete the sample identity review first.', 403)
      const { pin, ...details } = a
      const fingerprint = digest(JSON.stringify(details))
      const requestKey = u.id + ':' + a.requestId
      const wallet = u.wallet.id
      let toId = 'clearing',
        label = 'Wallet top-up',
        kind: string = 'Deposit',
        category = 'Deposit',
        risk: string | undefined
      if (a.type === 'topup') {
        toId = wallet
      } else if (a.type === 'transfer') {
        const destination = a.recipient.toLowerCase()
        const account =
          a.method === 'Mobile'
            ? { phoneKey: digest('phone:' + destination) }
            : a.method === 'UPI'
              ? { handle: destination }
              : null
        const other = account
          ? await tx.user.findUnique({ where: account, include: { wallet: true } })
          : null
        if (other?.suspended || (other && other.kyc !== 'APPROVED'))
          throw new Problem('Recipient unavailable.')
        if (other?.wallet) toId = other.wallet.id
        if (toId === 'clearing' && a.amount >= 1000000) {
          risk = 'External transfer of ₹10,000 or more'
          toId = 'reserve'
        }
        kind = a.method
        category = 'Transfers'
        label =
          a.label ||
          other?.name ||
          (a.method === 'UPI' ? destination : a.method + ' •••• ' + destination.slice(-4))
      } else {
        label = a.provider + ' · ' + a.service
        category = 'Bills'
        kind = 'BBPS'
      }
      const result = await post(tx, {
        fromId: a.type === 'topup' ? 'clearing' : wallet,
        toId,
        amount: a.amount,
        kind,
        category,
        label,
        risk,
        fingerprint,
        requestKey,
      })
      return {
        id: result.id,
        message:
          result.status === 'HELD' ? 'Funds held for admin review.' : 'Sandbox transaction recorded.',
      }
    }
    return { message: 'Changes saved.' }
  })
}

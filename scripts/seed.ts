import 'dotenv/config'
import { randomInt } from 'node:crypto'
import { createAccount } from '../lib/server/accounts'
import { db } from '../lib/server/db'
import { post } from '../lib/server/ledger'
import { hashPin, digest, seal } from '../lib/server/crypto'

async function seed() {
  if (
    process.env.LOCAL_OTP !== 'true' ||
    !/^http:\/\/localhost:/.test(process.env.NEXTAUTH_URL || '') ||
    new URL(process.env.DATABASE_URL!).hostname !== '127.0.0.1' ||
    process.env.NODE_ENV === 'production'
  )
    throw Error('Local sandbox only.')
  if (await db().user.count())
    throw Error('Seed requires an empty database. It never promotes an existing user.')
  for (const [name, phone, admin] of [
    ['Ananya Rao', '9000000001', false],
    ['Operations', '9000000002', true],
    ['Rohan Shah', '9000000003', false],
  ] as const) {
    const user = await createAccount(phone, name)
    const pin = String(randomInt(100000, 1000000))
    const pending = phone === '9000000003'
    const u = await db().user.update({
      where: { id: user.id },
      data: {
        role: admin ? 'ADMIN' : 'USER',
        kyc: pending ? 'PENDING' : 'APPROVED',
        pinHash: await hashPin(pin),
        ...(pending
          ? { documents: { create: { provider: 'DigiLocker', encryptedRef: seal('sample', user.id) } } }
          : {}),
      },
      include: { wallet: true },
    })
    console.log(name, phone, 'local PIN', pin)
    if (admin || pending) continue
    const rows: [string, string, number][] = [
      ['Sample deposit', 'Deposit', 3650000],
      ['Indigo Travel', 'Travel', 320000],
      ['Fresh Market', 'Shopping', 148000],
      ['Mobile recharge', 'Bills', 39900],
      ['Metro', 'Travel', 8500],
      ['Electricity', 'Bills', 123000],
      ['The Coffee House', 'Food', 34000],
      ['Lunch with friends', 'Food', 82500],
    ]
    for (const [label, category, amount] of rows) {
      const fromId = category === 'Deposit' ? 'clearing' : u.wallet!.id
      await db().$transaction((tx) =>
        post(tx, {
          amount,
          label,
          category,
          fromId,
          toId: fromId === 'clearing' ? u.wallet!.id : 'clearing',
          kind: 'Sample',
          requestKey: 'seed:' + label,
          fingerprint: digest(label),
        }),
      )
    }
    await db().beneficiary.createMany({
      data: ['Asha', 'Kiran', 'Dev'].map((name) => ({
        userId: u.id,
        name,
        handle: name.toLowerCase() + '@vupay',
      })),
    })
  }
}
seed().finally(() => db().$disconnect())

import { randomBytes, randomInt } from 'node:crypto'
import { db } from './db'
import { digest, seal } from './crypto'

export async function createAccount(phone: string, name: string, invite?: string) {
  const phoneKey = digest('phone:' + phone)
  const inviter = invite ? await db().user.findUnique({ where: { invite }, select: { id: true } }) : null
  return db().user.create({
    data: {
      phoneKey,
      phoneCipher: seal(phone, phoneKey),
      name,
      handle: 'vu' + randomBytes(5).toString('hex') + '@vupay',
      invite: randomBytes(6).toString('hex'),
      invitedBy: inviter?.id,
      wallet: { create: {} },
      cards: {
        create: [false, true].map((physical) => ({ physical, last4: String(randomInt(1000, 10000)) })),
      },
      banks: { create: { name: 'Sample Bank', last4: '4082' } },
      rewards: { create: { reason: 'Welcome reward', coins: 25 } },
    },
  })
}

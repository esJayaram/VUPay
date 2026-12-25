import { z } from 'zod'
import { amount, pin } from '@/lib/model'
import { actor } from '@/lib/server/auth'
import { checkPin } from '@/lib/server/wallet'
import { gateway } from '@/lib/server/providers'
import { db, Problem } from '@/lib/server/db'
import { api, body } from '@/lib/server/http'
export const POST = (req: Request) =>
  api(async () => {
    const input = z.strictObject({ amount, pin }).parse(await body(req)),
      u = await actor(),
      config = gateway()
    if (!config || u.kyc !== 'APPROVED') throw new Problem('Test checkout unavailable.', 403)
    await checkPin(u, input.pin)
    const r = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Basic ' + Buffer.from(config.key + ':' + config.secret).toString('base64'),
      },
      body: JSON.stringify({ amount: input.amount, currency: 'INR', receipt: crypto.randomUUID() }),
    })
    if (!r.ok) throw new Problem('Unable to create the test order.', 502)
    const result = z
      .object({
        id: z.string().startsWith('order_'),
        amount: z.literal(input.amount),
        currency: z.literal('INR'),
      })
      .parse(await r.json())
    await db().gatewayOrder.create({ data: { id: result.id, userId: u.id, amount: input.amount } })
    return { order_id: result.id, amount: result.amount, key: config.key, currency: 'INR' }
  })

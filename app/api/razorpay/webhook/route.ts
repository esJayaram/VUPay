import { z } from 'zod'
import { api, bytes } from '@/lib/server/http'
import { gateway } from '@/lib/server/providers'
import { validSignature } from '@/lib/server/crypto'
import { capture } from '@/lib/server/ledger'
import { Problem } from '@/lib/server/db'
export const POST = (req: Request) =>
  api(async () => {
    const config = gateway(),
      raw = await bytes(req, 256000)
    if (!config || !validSignature(raw, req.headers.get('x-razorpay-signature') || '', config.webhook))
      throw new Problem('Signature rejected.', 401)
    const obj = JSON.parse(raw.toString())
    if (obj?.event !== 'payment.captured') return { ignored: true }
    const payment = z
      .object({
        id: z.string().startsWith('pay_'),
        order_id: z.string().startsWith('order_'),
        amount: z.number().int().positive(),
        currency: z.literal('INR'),
        status: z.literal('captured'),
        captured: z.literal(true),
      })
      .parse(obj.payload?.payment?.entity)
    return capture(payment.order_id, payment.id, payment.amount)
  })

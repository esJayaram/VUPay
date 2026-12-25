import { randomInt } from 'node:crypto'
import { z } from 'zod'
import { mobile } from '@/lib/model'
import { localOtp } from '@/lib/server/auth'
import { api, body } from '@/lib/server/http'
import { cache, throttle, Problem } from '@/lib/server/db'
import { digest } from '@/lib/server/crypto'
export async function POST(req: Request) {
  return api(async () => {
    const { phone } = z.strictObject({ phone: mobile }).parse(await body(req))
    const key = digest('phone:' + phone)
    await throttle('sms:' + key, 3, 600)
    await throttle('sms:all', 120, 60)
    const code = String(randomInt(100000, 1000000))
    const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_FROM: from } = process.env
    if (!localOtp()) {
      if (!sid || !token || !from) throw new Problem('SMS delivery is not configured.', 503)
      const result = await fetch(
        'https://api.twilio.com/2010-04-01/Accounts/' + encodeURIComponent(sid) + '/Messages.json',
        {
          method: 'POST',
          headers: { Authorization: 'Basic ' + Buffer.from(sid + ':' + token).toString('base64') },
          body: new URLSearchParams({
            From: from,
            To: '+91' + phone,
            Body: 'VUPAY verification code ' + code + '. Expires in 3 minutes. Never share this code.',
          }),
          signal: AbortSignal.timeout(8000),
        },
      )
      if (!result.ok) throw new Problem('Unable to deliver the code.', 502)
    }
    await cache().set('otp:' + key, digest('otp:' + key + ':' + code), 'EX', 180)
    return localOtp() ? { localCode: code } : { sent: true }
  })
}

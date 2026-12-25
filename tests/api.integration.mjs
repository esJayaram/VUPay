import assert from 'node:assert/strict'
import { test } from 'node:test'
import { randomUUID } from 'node:crypto'

// Exercise the HTTP boundary only on a developer's own seeded local sandbox.
const base = 'http://localhost:3000'
const jar = new Map()
async function call(path, data, asForm = false) {
  const res = await fetch(base + path, {
    method: data ? 'POST' : 'GET',
    redirect: 'manual',
    headers: {
      origin: base,
      cookie: [...jar].map(([k, v]) => k + '=' + v).join('; '),
      'content-type': asForm ? 'application/x-www-form-urlencoded' : 'application/json',
    },
    body: data ? (asForm ? new URLSearchParams(data) : JSON.stringify(data)) : undefined,
  })
  for (const line of res.headers.getSetCookie()) {
    const pair = line.split(';')[0],
      index = pair.indexOf('=')
    jar.set(pair.slice(0, index), pair.slice(index + 1))
  }
  return res
}
async function signIn(phone, pin, mode = 'login') {
  jar.clear()
  const otp = await call('/api/auth/otp', { phone })
  assert.equal(otp.status, 200)
  const { localCode: code } = await otp.json()
  assert.ok(code, 'Requires local OTP mode')
  const { csrfToken } = await (await call('/api/auth/csrf')).json()
  const login = await call(
    '/api/auth/callback/credentials',
    {
      phone,
      pin,
      code,
      name: 'Test account',
      mode,
      invite: '',
      csrfToken,
      json: 'true',
      callbackUrl: base + '/dashboard',
    },
    true,
  )
  assert.equal(login.status, 200)
  const profile = await call('/api/wallet')
  assert.equal(profile.status, 200)
  return profile.json()
}

test('customer, new account and admin round trip', async () => {
  const pin = process.env.TEST_USER_PIN
  const admin = process.env.TEST_ADMIN_PIN
  assert.ok(pin && admin, 'Set TEST_USER_PIN and TEST_ADMIN_PIN to the local seed PINs.')
  assert.equal((await call('/api/wallet')).status, 401)
  const user = await signIn('9000000001', pin)
  assert.equal((await call('/api/admin')).status, 403)
  const transfer = {
    type: 'transfer',
    method: 'UPI',
    recipient: 'sample@vupay',
    amount: 3000,
    pin,
    ifsc: '',
    label: 'Sample lunch',
    requestId: randomUUID(),
  }
  const results = await Promise.all([call('/api/wallet', transfer), call('/api/wallet', transfer)])
  assert.deepEqual(
    results.map((r) => r.status),
    [200, 200],
  )
  assert.equal((await call('/api/wallet', { ...transfer, amount: 3001 })).status, 409)
  const updated = await (await call('/api/wallet')).json()
  assert.equal(updated.balance, user.balance - 3000)
  assert.equal(
    (await call('/api/wallet', { ...transfer, pin: '0000', requestId: randomUUID() })).status,
    403,
  )
  const fresh = '9' + String(Date.now()).slice(-9)
  const applicant = await signIn(fresh, '', 'signup')
  assert.equal(applicant.kyc, 'NEW')
  const kyc = await call('/api/wallet', {
    type: 'kyc',
    pan: 'TESTP1234A',
    code: '482910',
    selfie: true,
    pin: '374218',
    provider: 'DigiLocker',
  })
  assert.equal(kyc.status, 200)
  assert.equal(
    (await call('/api/wallet', { ...transfer, requestId: randomUUID(), pin: '374218' })).status,
    403,
  )
  await signIn('9000000002', admin)
  const operations = await (await call('/api/admin')).json()
  const pending = operations.docs.find((r) => r.name === 'Test account')
  assert.ok(pending)
  assert.equal((await call('/api/admin', { type: 'approve', id: pending.id })).status, 200)
  assert.equal((await call('/api/admin', { type: 'approve', id: pending.id })).status, 409)
  assert.equal((await signIn(fresh, '374218')).kyc, 'APPROVED')
})

test('card controls persist while card identity stays read-only', async () => {
  const pin = process.env.TEST_USER_PIN
  assert.ok(pin)
  const { cards } = await signIn('9000000001', pin)
  const { id, frozen, online, international, contactless, spendLimit, last4 } = cards[0]
  const update = {
    type: 'card',
    id,
    frozen: !frozen,
    online,
    international,
    contactless,
    spendLimit,
    pin,
  }
  assert.equal((await call('/api/wallet', { ...update, last4 })).status, 400)
  assert.equal((await call('/api/wallet', update)).status, 200)
  const current = await (await call('/api/wallet')).json()
  assert.equal(current.cards[0].frozen, !frozen)
  assert.equal(current.cards[0].last4, last4)
  assert.equal((await call('/api/wallet', { ...update, frozen })).status, 200)
})

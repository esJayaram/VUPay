import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac, randomBytes, randomUUID } from 'node:crypto'
import { actions, amount, paise, parseQR, upiLink, validateRecipient } from '../lib/model'
import { seal, unseal, hashPin, matches, validSignature } from '../lib/server/crypto'
import { gateway } from '../lib/server/providers'
import { origin } from '../lib/server/http'
process.env.FIELD_KEY_BASE64 = randomBytes(32).toString('base64')
process.env.LOOKUP_KEY = randomBytes(32).toString('hex')
test('decimal rupees map to integer paise', () => {
  assert.equal(paise('100.05'), 10005)
  assert.equal(paise('0.3'), 30)
  for (const v of ['2e2', '-20', 'NaN', '12.354', 'Infinity', '']) assert.equal(paise(v), 0)
})
test('server rejects zero, partial paise and amounts over the sandbox cap', () => {
  for (const v of [0, 99, 100.2, 5000001, '100']) assert.equal(amount.safeParse(v).success, false)
  assert.equal(amount.parse(5000000), 5000000)
})
test('unknown fields cannot override ownership or roles', () => {
  const body = { type: 'topup', amount: 500, pin: '1205', requestId: randomUUID() }
  assert.ok(actions.safeParse(body).success)
  assert.ok(!actions.safeParse({ ...body, role: 'ADMIN' }).success)
  assert.ok(!actions.safeParse({ ...body, pin: '12456' }).success)
})
test('UPI round-trip and URI constraints', () => {
  assert.deepEqual(parseQR(upiLink('alice@vupay', 'A & B', 10050)), {
    recipient: 'alice@vupay',
    amount: '100.50',
  })
  for (const s of [
    'https://example.org',
    'upi://pay?pa=a@b',
    'upi://pay?pa=alice@vupay&cu=USD',
    'upi://pay?pa=alice@vupay&am=-5',
  ])
    assert.throws(() => parseQR(s))
})
test('bank transfers require account and IFSC', () => {
  const sample = {
    type: 'transfer' as const,
    method: 'NEFT' as const,
    amount: 500,
    recipient: '123456789012',
    ifsc: 'TEST0000234',
    pin: '1234',
    requestId: randomUUID(),
    label: '',
  }
  assert.ok(validateRecipient(sample))
  assert.ok(!validateRecipient({ ...sample, ifsc: '' }))
})
test('AES-GCM is bound to the owner and rejects altered data', () => {
  const value = seal('sample', 'profile')
  assert.equal(unseal(value, 'profile'), 'sample')
  assert.notEqual(value, seal('sample', 'profile'))
  assert.throws(() => unseal(value, 'other'))
  const bytes = Buffer.from(value, 'base64')
  bytes[13] ^= 1
  assert.throws(() => unseal(bytes.toString('base64'), 'profile'))
})
test('PIN storage uses independent salts and verifies only the correct PIN', async () => {
  const a = await hashPin('5217')
  assert.notEqual(a, await hashPin('5217'))
  assert.ok(await matches('5217', a))
  assert.ok(!(await matches('1234', a)))
})
test('only signed raw webhook bytes are accepted', () => {
  const key = randomBytes(20).toString('hex'),
    body = Buffer.from('{"status":"captured"}')
  const sig = createHmac('sha256', key).update(body).digest('hex')
  assert.ok(validSignature(body, sig, key))
  assert.ok(!validSignature(Buffer.from('{}'), sig, key))
  assert.ok(!validSignature(body, '', key))
})
test('live gateway keys never enable this sandbox', () => {
  process.env.RAZORPAY_KEY_ID = 'rzp_live_example'
  process.env.RAZORPAY_KEY_SECRET = 'fixture'
  process.env.RAZORPAY_WEBHOOK_SECRET = 'fixture'
  assert.equal(gateway(), null)
})
test('API writes must originate on the configured host', () => {
  process.env.NEXTAUTH_URL = 'https://vupay.in'
  assert.throws(() =>
    origin(new Request('https://vupay.in', { headers: { origin: 'https://example.com' } })),
  )
  assert.doesNotThrow(() =>
    origin(new Request('https://vupay.in', { headers: { origin: 'https://vupay.in' } })),
  )
})

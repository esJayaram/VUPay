import { z } from 'zod'
export const mobile = z.string().regex(/^[6-9]\d{9}$/)
export const pin = z.string().regex(/^(\d{4}|\d{6})$/)
export const amount = z.number().int().min(100).max(5000000)
export const methods = ['UPI', 'Mobile', 'IMPS', 'NEFT'] as const
export const billTypes = [
  'Mobile prepaid',
  'Mobile postpaid',
  'Electricity',
  'Water',
  'DTH',
  'Broadband',
  'FASTag',
] as const
export const handle = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[\w.-]{2,64}@[a-z0-9]{2,32}$/)
const id = z.string().min(1).max(64)
const request = { requestId: z.uuid(), amount, pin }
export const actions = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('transfer'),
    ...request,
    method: z.enum(methods),
    recipient: z.string().trim().min(2).max(97),
    ifsc: z.string().max(11),
    label: z.string().trim().max(40),
  }),
  z.strictObject({ type: z.literal('topup'), ...request }),
  z.strictObject({
    type: z.literal('bill'),
    ...request,
    service: z.enum(billTypes),
    account: z.string().regex(/^[a-zA-Z0-9-]{5,24}$/),
    provider: z.string().min(2).max(45),
  }),
  z.strictObject({ type: z.literal('budget'), amount }),
  z.strictObject({
    type: z.literal('card'),
    id,
    frozen: z.boolean(),
    online: z.boolean(),
    international: z.boolean(),
    contactless: z.boolean(),
    spendLimit: amount,
    pin,
    newPin: pin.optional(),
  }),
  z.strictObject({ type: z.literal('claim'), id }),
  z.strictObject({
    type: z.literal('kyc'),
    pan: z.literal('TESTP1234A'),
    code: z.literal('482910'),
    selfie: z.literal(true),
    provider: z.enum(['DigiLocker', 'OCR']),
    pin,
  }),
  z.strictObject({ type: z.literal('contact'), name: z.string().trim().min(2).max(36), handle }),
])
export type Action = z.infer<typeof actions>
export const adminAction = z.strictObject({
  type: z.enum(['suspend', 'restore', 'approve', 'reject', 'clear', 'reverse']),
  id,
})
export const rupees = (n: number) =>
  Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: n % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(n / 100)
export function paise(value: string) {
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(value)) return 0
  const [whole, fraction = ''] = value.split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}
export function upiLink(id: string, name: string, amount?: number) {
  const params = new URLSearchParams({ pa: handle.parse(id), pn: name, cu: 'INR' })
  if (amount) params.set('am', (amount / 100).toFixed(2))
  return 'upi://pay?' + params.toString()
}
export function parseQR(input: string) {
  const url = new URL(input)
  if (
    url.protocol !== 'upi:' ||
    url.hostname !== 'pay' ||
    (url.searchParams.get('cu') ?? 'INR') !== 'INR'
  )
    throw Error('Unsupported QR')
  const amt = url.searchParams.get('am')
  if (amt !== null && !amount.safeParse(paise(amt)).success) throw Error('Invalid amount')
  return { recipient: handle.parse(url.searchParams.get('pa')), amount: amt || '' }
}
export function validateRecipient(a: Extract<Action, { type: 'transfer' }>) {
  if (a.method === 'UPI') return handle.safeParse(a.recipient).success
  if (a.method === 'Mobile') return mobile.safeParse(a.recipient).success
  return /^\d{9,18}$/.test(a.recipient) && /^[A-Z]{4}0[A-Z0-9]{6}$/.test(a.ifsc)
}
export type CardData = {
  id: string
  physical: boolean
  last4: string
  frozen: boolean
  online: boolean
  international: boolean
  contactless: boolean
  spendLimit: number
}
export type Activity = {
  id: string
  label: string
  category: string
  amount: number
  status: string
  createdAt: string
  kind: string
}
export type Profile = {
  name: string
  handle: string
  kyc: string
  balance: number
  budget: number
  invite: string
  admin: boolean
  gateway: boolean
  cards: CardData[]
  banks: { name: string; last4: string }[]
  contacts: { name: string; handle: string }[]
  rewards: { id: string; reason: string; coins: number; claimedAt: string | null }[]
  activity: Activity[]
  spending: Record<string, number>
  hasPin: boolean
}
export type Ops = {
  users: { id: string; name: string; kyc: string; suspended: boolean; handle: string }[]
  docs: { id: string; name: string; provider: string }[]
  flags: { id: string; amount: number; risk: string | null; label: string; status: string }[]
  health: { database: number; redis: number; volume: number }
}

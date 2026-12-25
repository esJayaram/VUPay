import { randomUUID } from 'node:crypto'
import { billTypes } from '../model'
import { Problem } from './db'

// Provider adapters return references. Never retain document scans, selfies or Aadhaar numbers.
export interface IdentityProvider {
  verify(input: { pan: string; code: string; selfie: boolean }): Promise<{ reference: string }>
}
const kycSandbox: IdentityProvider = {
  async verify(input) {
    if (input.pan !== 'TESTP1234A' || input.code !== '482910' || !input.selfie)
      throw new Problem('Use the sample verification details.')
    return { reference: 'sandbox-' + randomUUID() }
  },
}
export const identity: { DigiLocker: IdentityProvider; OCR: IdentityProvider } = {
  OCR: kycSandbox,
  DigiLocker: kycSandbox,
}
export interface BharatConnect {
  validate(
    service: (typeof billTypes)[number],
    provider: string,
    consumer: string,
  ): Promise<{ reference: string }>
}
export const bbps: BharatConnect = {
  async validate(service, provider, consumer) {
    if (!provider.trim() || !consumer || !billTypes.includes(service))
      throw new Problem('Choose a service and biller.')
    return { reference: 'demo-bill-' + randomUUID() }
  },
}
export function gateway() {
  const {
    RAZORPAY_KEY_ID: key,
    RAZORPAY_KEY_SECRET: secret,
    RAZORPAY_WEBHOOK_SECRET: webhook,
  } = process.env
  return key?.startsWith('rzp_test_') && secret && webhook ? { key, secret, webhook } : null
}

import {
  randomBytes,
  createCipheriv,
  createDecipheriv,
  createHmac,
  timingSafeEqual,
  scrypt,
} from 'node:crypto'

function key() {
  const k = Buffer.from(process.env.FIELD_KEY_BASE64 || '', 'base64')
  if (k.length !== 32) throw Error('Missing field encryption key')
  return k
}
export function seal(value: string, context: string) {
  const nonce = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key(), nonce)
  cipher.setAAD(Buffer.from(context))
  return Buffer.concat([
    nonce,
    cipher.update(value, 'utf8'),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
}
export function unseal(value: string, context: string) {
  const b = Buffer.from(value, 'base64')
  const cipher = createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12))
  cipher.setAAD(Buffer.from(context))
  cipher.setAuthTag(b.subarray(-16))
  return Buffer.concat([cipher.update(b.subarray(12, -16)), cipher.final()]).toString()
}
export function digest(value: string) {
  if ((process.env.LOOKUP_KEY?.length ?? 0) < 32) throw Error('Missing lookup key')
  return createHmac('sha256', process.env.LOOKUP_KEY!).update(value).digest('hex')
}
const derive = (pin: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(
      digest('pin:' + pin),
      salt,
      32,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (err, b) => (err ? reject(err) : resolve(b)),
    ),
  )
export async function hashPin(pin: string) {
  const salt = randomBytes(16).toString('hex')
  return salt + ':' + (await derive(pin, salt)).toString('hex')
}
export async function matches(pin: string, encoded: string) {
  const [salt, hash] = encoded.split(':')
  return timingSafeEqual(await derive(pin, salt), Buffer.from(hash, 'hex'))
}
export function validSignature(body: Buffer, signature: string, secret: string) {
  return (
    !!secret &&
    /^[a-f0-9]{64}$/i.test(signature) &&
    timingSafeEqual(createHmac('sha256', secret).update(body).digest(), Buffer.from(signature, 'hex'))
  )
}

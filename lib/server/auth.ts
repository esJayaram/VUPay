import { getServerSession, type NextAuthOptions } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { mobile, pin } from '../model'
import { cache, db, Problem, throttle } from './db'
import { digest, matches } from './crypto'
import { createAccount } from './accounts'

const login = z.object({
  phone: mobile,
  code: z.string().regex(/^\d{6}$/),
  mode: z.enum(['login', 'signup']),
  pin: z.union([pin, z.literal('')]),
  name: z.string().trim().max(48),
  invite: z.string().max(12),
})
export function localOtp() {
  return (
    process.env.NODE_ENV === 'development' &&
    process.env.LOCAL_OTP === 'true' &&
    /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(process.env.NEXTAUTH_URL ?? '')
  )
}
export const authOptions: NextAuthOptions = {
  providers: [
    Credentials({
      name: 'Mobile',
      credentials: { phone: {}, code: {}, mode: {}, pin: {}, name: {}, invite: {} },
      async authorize(raw) {
        const parsed = login.safeParse(raw)
        if (!parsed.success) return null
        const a = parsed.data,
          phoneKey = digest('phone:' + a.phone)
        await throttle('auth:' + phoneKey, 6, 600)
        const proof = digest('otp:' + phoneKey + ':' + a.code)
        // A correct OTP can be consumed exactly once, including concurrent attempts.
        const verified = await cache().eval(
          "if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('DEL',KEYS[1]) else return 0 end",
          1,
          'otp:' + phoneKey,
          proof,
        )
        if (!verified) return null
        let user = await db().user.findUnique({ where: { phoneKey } })
        if (a.mode === 'signup') {
          if (user || a.name.length < 2) return null
          user = await createAccount(a.phone, a.name, a.invite)
        }
        if (!user || user.suspended || (!user.pinHash && user.role === 'ADMIN')) return null
        if (user.pinHash && (!a.pin || !(await matches(a.pin, user.pinHash)))) return null
        return { id: user.id, name: user.name, version: user.version }
      },
    }),
  ],
  pages: { signIn: '/login' },
  session: { strategy: 'jwt', maxAge: 1800 },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.version = (user as typeof user & { version: number }).version
        token.sid = randomUUID()
        await cache().set('sid:' + token.sid, user.id, 'EX', 1800)
      }
      return token
    },
    async session({ session, token }) {
      return { ...session, uid: token.sub, sid: token.sid, version: token.version }
    },
  },
  events: {
    async signOut({ token }) {
      if (token?.sid) await cache().del('sid:' + token.sid)
    },
  },
}
export async function actor(admin = false) {
  const session = (await getServerSession(authOptions)) as {
    uid?: string
    sid?: string
    version?: number
  } | null
  if (!session?.uid || !session.sid || (await cache().get('sid:' + session.sid)) !== session.uid)
    throw new Problem('Please sign in again.', 401)
  const user = await db().user.findUnique({ where: { id: session.uid }, include: { wallet: true } })
  if (!user || user.suspended || user.version !== session.version || !user.wallet)
    throw new Problem('Session expired.', 401)
  if (admin && user.role !== 'ADMIN') throw new Problem('Admin access required.', 403)
  return { ...user, wallet: user.wallet }
}

import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import Redis from 'ioredis'

const globalDb = globalThis as unknown as { walletDb?: PrismaClient; walletCache?: Redis }
export function db() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw Error('Missing database URL')
  return (globalDb.walletDb ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString, max: 8, connectionTimeoutMillis: 5000 }),
  }))
}

export function cache() {
  if (!process.env.REDIS_URL) throw Error('Missing cache URL')
  return (globalDb.walletCache ??= new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: 1,
    connectTimeout: 2500,
    commandTimeout: 3000,
  }))
}

export class Problem extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message)
  }
}
export async function throttle(key: string, limit: number, seconds: number) {
  // Atomic expiry avoids permanent lockout if a worker exits mid-request.
  const value = await cache().eval(
    "local n=redis.call('INCR',KEYS[1]);if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n",
    1,
    'rate:' + key,
    seconds,
  )
  if (Number(value) > limit) throw new Problem('Too many attempts. Try again later.', 429)
}

import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
const key = () => randomBytes(32).toString('hex')
const pg = key(),
  redis = key()
const env = readFileSync('.env.example', 'utf8')
  .replace('NEXTAUTH_SECRET=', 'NEXTAUTH_SECRET=' + key())
  .replace('FIELD_KEY_BASE64=', 'FIELD_KEY_BASE64=' + randomBytes(32).toString('base64'))
  .replace('LOOKUP_KEY=', 'LOOKUP_KEY=' + key())
  .replace('POSTGRES_PASSWORD=', 'POSTGRES_PASSWORD=' + pg)
  .replace('REPLACE_PG', pg)
  .replace('REDIS_PASSWORD=', 'REDIS_PASSWORD=' + redis)
  .replace('REPLACE_REDIS', redis)
  .replace('LOCAL_OTP=false', 'LOCAL_OTP=true')
writeFileSync('.env', env, { mode: 0o600, flag: 'wx' })
console.log('Created local .env. Start the database and Redis with docker compose up -d --wait.')

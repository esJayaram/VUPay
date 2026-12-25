import { Problem } from './db'
import { ZodError } from 'zod'
export function origin(req: Request) {
  const base = process.env.NEXTAUTH_URL
  if (!base || req.headers.get('origin') !== new URL(base).origin)
    throw new Problem('Origin rejected.', 403)
}
export async function bytes(req: Request, max = 8192) {
  const reader = req.body?.getReader()
  if (!reader) throw new Problem('Empty body.')
  const parts: Buffer[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if ((size += value.byteLength) > max) {
      await reader.cancel()
      throw new Problem('Body too large.', 413)
    }
    parts.push(Buffer.from(value))
  }
  return Buffer.concat(parts)
}
export async function body(req: Request) {
  origin(req)
  if (!req.headers.get('content-type')?.startsWith('application/json'))
    throw new Problem('Expected JSON.', 415)
  return JSON.parse((await bytes(req)).toString())
}
export async function api(fn: () => Promise<unknown>) {
  try {
    return Response.json(await fn(), { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (e) {
    if (e instanceof Problem) return Response.json({ error: e.message }, { status: e.status })
    if (e instanceof ZodError || e instanceof SyntaxError)
      return Response.json({ error: 'Check the details and try again.' }, { status: 400 })
    console.error('Request failed', e instanceof Error ? e.name : 'unknown')
    return Response.json(
      { error: 'Service unavailable. Check your activity before retrying.' },
      { status: 503 },
    )
  }
}

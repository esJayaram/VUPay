import { redirect } from 'next/navigation'
import { actor } from './auth'
import { Problem } from './db'
export async function guard(path: string, admin = false) {
  try {
    return await actor(admin)
  } catch (e) {
    if (e instanceof Problem && e.status === 403) redirect('/dashboard')
    if (e instanceof Problem && e.status === 401) redirect('/login?next=' + encodeURIComponent(path))
    throw e
  }
}

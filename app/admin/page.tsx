import { guard } from '@/lib/server/guard'
import { Admin } from '@/components/admin'
export const metadata = { title: 'Operations', robots: { index: false } }
export default async function AdminPage() {
  await guard('/admin', true)
  return <Admin />
}

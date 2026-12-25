import { Login } from '@/components/login'
import { localOtp } from '@/lib/server/auth'
export const metadata = { title: 'Sign in', robots: { index: false } }
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; next?: string; invite?: string }>
}) {
  const { mode, next, invite } = await searchParams
  return (
    <Login
      local={localOtp()}
      signup={mode === 'signup'}
      destination={
        next &&
        /^\/(dashboard(\/(transfer|bills|analytics|rewards|cards))?|admin)(\?mode=(split|receive|scan|add))?$/.test(
          next,
        )
          ? next
          : '/dashboard'
      }
      invite={invite?.slice(0, 12) ?? ''}
    />
  )
}

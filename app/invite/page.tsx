import { Logo } from '@/components/shared'
import Link from 'next/link'
export default async function Invite({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code } = await searchParams
  const valid = code && /^[a-f0-9]{12}$/.test(code)
  return (
    <main id="main" className="wrap py-10">
      <Logo />
      <div className="panel pad stack max-w-xl mx-auto mt-24">
        <h1 className="text-3xl font-bold">{valid ? 'You’re invited to VUPAY' : 'Invite friends'}</h1>
        <p>
          {valid
            ? 'Open your test wallet. After sample verification, your friend receives 50 sandbox coins.'
            : 'Find your personal invite link in Rewards and earn 50 sample coins for each approved referral.'}
        </p>
        <Link
          className="btn primary"
          href={valid ? '/login?mode=signup&invite=' + code : '/dashboard/rewards'}
        >
          {valid ? 'Open free account' : 'View rewards'}
        </Link>
      </div>
    </main>
  )
}

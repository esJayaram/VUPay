import { WalletPage } from '@/components/wallet-page'
import { Rewards } from '@/components/rewards'
export const metadata = { title: 'Rewards', robots: { index: false } }
export default async function Page() {
  return (
    <WalletPage path="/dashboard/rewards">
      <Rewards />
    </WalletPage>
  )
}

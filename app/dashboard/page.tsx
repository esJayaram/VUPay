import { WalletPage } from '@/components/wallet-page'
import { Overview } from '@/components/overview'
export const metadata = { title: 'Overview', robots: { index: false } }
export default async function Page() {
  return (
    <WalletPage path="/dashboard">
      <Overview />
    </WalletPage>
  )
}

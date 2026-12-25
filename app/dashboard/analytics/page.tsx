import { WalletPage } from '@/components/wallet-page'
import { Analytics } from '@/components/analytics'
export const metadata = { title: 'Analytics', robots: { index: false } }
export default async function Page() {
  return (
    <WalletPage path="/dashboard/analytics">
      <Analytics />
    </WalletPage>
  )
}

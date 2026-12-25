import { WalletPage } from '@/components/wallet-page'
import { Bills } from '@/components/bills'
export const metadata = { title: 'Bills', robots: { index: false } }
export default async function Page() {
  return (
    <WalletPage path="/dashboard/bills">
      <Bills />
    </WalletPage>
  )
}

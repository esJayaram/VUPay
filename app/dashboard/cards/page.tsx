import { WalletPage } from '@/components/wallet-page'
import { Cards } from '@/components/cards'
export const metadata = { title: 'Cards', robots: { index: false } }
export default async function Page() {
  return (
    <WalletPage path="/dashboard/cards">
      <Cards />
    </WalletPage>
  )
}

import { WalletPage } from '@/components/wallet-page'
import { Transfer } from '@/components/transfer'
export const metadata = { title: 'Transfer', robots: { index: false } }
export default async function Page({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const mode = (await searchParams).mode
  const target = mode && ['add', 'receive', 'scan', 'split'].includes(mode) ? mode : 'send'
  return (
    <WalletPage path="/dashboard/transfer" mode={target}>
      <Transfer initial={target} key={target} />
    </WalletPage>
  )
}

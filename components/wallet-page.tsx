import { guard } from '@/lib/server/guard'
import { profile } from '@/lib/server/wallet'
import { WalletShell } from './wallet-shell'
export async function WalletPage({
  path,
  mode,
  children,
}: {
  path: string
  mode?: string
  children: React.ReactNode
}) {
  await guard(path + (mode && mode !== 'send' ? '?mode=' + mode : ''))
  return (
    <WalletShell initial={await profile()} path={path}>
      {children}
    </WalletShell>
  )
}

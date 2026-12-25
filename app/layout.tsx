import type { Metadata } from 'next'
import '@fontsource-variable/manrope/index.css'
import '@fontsource-variable/space-grotesk/index.css'
import './globals.css'
import { Toaster } from 'sonner'
export const metadata: Metadata = {
  metadataBase: new URL('https://vupay.in'),
  title: { default: 'VUPAY | Your Money. Your Way.', template: '%s | VUPAY' },
  description:
    'Explore wallet transfers, UPI payments, smart cards and cashback with the VUPAY sandbox.',
  openGraph: {
    title: 'VUPAY | Your Money. Your Way.',
    description: 'Explore a digital wallet built for everyday payments.',
    type: 'website',
    siteName: 'VUPAY',
  },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('vu-theme')==='light')document.documentElement.dataset.theme='light'}catch{}",
          }}
        />
        <a href="#main" className="skip">
          Skip to content
        </a>
        {children}
        <Toaster richColors position="bottom-right" closeButton />
      </body>
    </html>
  )
}

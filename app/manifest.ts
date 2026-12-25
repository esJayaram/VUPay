import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'VUPAY Wallet Sandbox',
    short_name: 'VUPAY',
    description: 'Your Money. Your Way. Explore a digital wallet in test mode.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: '#090D16',
    background_color: '#090D16',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}

'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import QRCode from 'qrcode'
import { Button } from './ui/button'
export function Logo() {
  return (
    <Link href="/" aria-label="VUPAY home" className="brand">
      <span className="glyph" aria-hidden="true" />
      <span>
        VU<strong>PAY</strong>
      </span>
    </Link>
  )
}
export function Theme() {
  const [light, set] = useState(false)
  useEffect(() => set(document.documentElement.dataset.theme === 'light'), [])
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
      onClick={() => {
        const mode = light ? 'dark' : 'light'
        document.documentElement.dataset.theme = mode
        set(!light)
        try {
          localStorage.setItem('vu-theme', mode)
        } catch {}
      }}
    >
      {light ? <Moon size={19} /> : <Sun size={20} />}
    </Button>
  )
}
export function QR({ text, size = 168, label }: { text: string; size?: number; label: string }) {
  const [src, set] = useState('')
  useEffect(() => {
    let active = true
    set('')
    QRCode.toDataURL(text, { width: Math.max(size * 3, 360), margin: 3, errorCorrectionLevel: 'M' })
      .then((url) => {
        if (active) set(url)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [text, size])
  return src ? (
    <img className="qr" src={src} width={size} height={size} alt={label} />
  ) : (
    <div className="skeleton" style={{ height: size, width: size }} />
  )
}
export function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  )
}
export async function request<T = Record<string, string>>(url: string, data?: unknown): Promise<T> {
  const response = await fetch(url, {
    method: data ? 'POST' : 'GET',
    body: data ? JSON.stringify(data) : undefined,
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  })
  const value = await response.json()
  if (!response.ok) throw Error(value.error || 'Request failed.')
  return value
}
export function message(e: unknown) {
  return e instanceof Error ? e.message : 'Please try again.'
}

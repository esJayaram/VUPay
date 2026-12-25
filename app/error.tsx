'use client'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="wrap py-20">
      <h1 className="text-3xl font-bold">This page is temporarily unavailable</h1>
      <p className="muted my-4">Check your connection and try again.</p>
      <button className="btn primary" onClick={reset}>
        Try again
      </button>
    </main>
  )
}

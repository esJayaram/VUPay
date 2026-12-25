export default function Loading() {
  return (
    <div className="wrap py-20 grid gap-6" aria-label="Loading" role="status">
      <div className="skeleton h-14 w-64" />
      <div className="skeleton h-60" />
      <div className="skeleton h-80" />
    </div>
  )
}

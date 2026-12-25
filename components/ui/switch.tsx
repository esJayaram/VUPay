'use client'
import * as S from '@radix-ui/react-switch'
export function Switch({
  checked,
  label,
  change,
}: {
  checked: boolean
  label: string
  change: (value: boolean) => void
}) {
  return (
    <div className="line">
      <span>{label}</span>
      <S.Root aria-label={label} checked={checked} onCheckedChange={change} className="switch">
        <S.Thumb />
      </S.Root>
    </div>
  )
}

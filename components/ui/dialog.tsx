'use client'
import * as D from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <D.Root
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose()
      }}
    >
      <D.Portal>
        <D.Overlay className="overlay" />
        <D.Content className="dialog">
          <D.Title className="pr-9 text-2xl font-bold">{title}</D.Title>
          <D.Description className="muted text-sm mt-2 mb-6">{description}</D.Description>
          {children}
          <D.Close aria-label="Close dialog" className="absolute right-4 top-4 iconbtn">
            <X size={20} />
          </D.Close>
        </D.Content>
      </D.Portal>
    </D.Root>
  )
}

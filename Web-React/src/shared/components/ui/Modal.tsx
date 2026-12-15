import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  className?: string
}

export function Modal({ open, onClose, title, children, className }: ModalProps) {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('relative z-10 w-full max-w-md rounded-xl bg-surface p-6 shadow-xl', className)}>
        <div className="flex items-center justify-between mb-4">
          {title && <h3 className="text-lg font-semibold text-fg">{title}</h3>}
          <button
            onClick={onClose}
            className="ml-auto rounded-lg p-1 text-fg-faint hover:bg-surface-muted hover:text-fg-secondary"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

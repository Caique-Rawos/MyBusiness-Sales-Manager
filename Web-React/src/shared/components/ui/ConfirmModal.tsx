import { TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Modal } from './Modal'
import Button from './Button'

interface ConfirmModalProps {
  open: boolean
  title?: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  pendingLabel?: string
  isPending?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  pendingLabel,
  isPending = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const { t } = useTranslation()
  return (
    <Modal open={open} onClose={onCancel} className="max-w-sm">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-500/15">
          <TriangleAlert size={24} className="text-red-600" />
        </div>
        <div>
          <p className="text-base font-semibold text-fg">{title ?? t('confirmDelete.title')}</p>
          <p className="mt-1 text-sm text-fg-muted">{description ?? t('confirmDelete.description')}</p>
        </div>
        <div className="flex w-full gap-3">
          <Button variant="secondary" className="flex-1" onClick={onCancel} disabled={isPending}>
            {cancelLabel ?? t('confirmDelete.cancel')}
          </Button>
          <Button variant="danger" className="flex-1" onClick={onConfirm} disabled={isPending}>
            {isPending ? (pendingLabel ?? t('confirmDelete.pending')) : (confirmLabel ?? t('confirmDelete.confirm'))}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

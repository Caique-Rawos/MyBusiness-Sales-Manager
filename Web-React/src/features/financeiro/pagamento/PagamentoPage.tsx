import { useState } from 'react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { usePagamentos, useCreatePagamento, useUpdatePagamento, useDeletePagamento } from './hooks'
import { PagamentoForm } from './PagamentoForm'
import { PagamentoTable } from './PagamentoTable'
import { ConfirmModal } from '../../../shared/components/ui/ConfirmModal'
import type { Pagamento } from './types'
import type { PagamentoFormData } from './schemas'

export function PagamentoPage() {
  const { t } = useTranslation('financeiro')
  const [editing, setEditing] = useState<Pagamento | null>(null)
  const [deleting, setDeleting] = useState<Pagamento | null>(null)

  const { data: pagamentos = [], isLoading } = usePagamentos()
  const createMutation = useCreatePagamento()
  const updateMutation = useUpdatePagamento()
  const deleteMutation = useDeletePagamento()

  const isPending = createMutation.isPending || updateMutation.isPending

  function handleSubmit(data: PagamentoFormData) {
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, data },
        {
          onSuccess: () => { toast.success(t('pagamento.updated')); setEditing(null) },
          onError: () => toast.error(t('common.updateError')),
        },
      )
    } else {
      createMutation.mutate(data, {
        onSuccess: () => toast.success(t('pagamento.created')),
        onError: () => toast.error(t('common.createError')),
      })
    }
  }

  function handleConfirmDelete() {
    if (!deleting) return
    deleteMutation.mutate(deleting.id, {
      onSuccess: () => {
        toast.success(t('pagamento.deleted'))
        if (editing?.id === deleting.id) setEditing(null)
        setDeleting(null)
      },
      onError: () => {
        toast.error(t('common.deleteError'))
        setDeleting(null)
      },
    })
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t('pagamento.title')}</h1>
      <PagamentoForm
        editing={editing}
        onSubmit={handleSubmit}
        onNew={() => setEditing(null)}
        isPending={isPending}
      />
      <PagamentoTable
        pagamentos={pagamentos}
        isLoading={isLoading}
        onEdit={setEditing}
        onDelete={setDeleting}
      />
      <ConfirmModal
        open={!!deleting}
        title={t('common.deleteTitle', { name: deleting?.descricao })}
        description={t('common.irreversible')}
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}

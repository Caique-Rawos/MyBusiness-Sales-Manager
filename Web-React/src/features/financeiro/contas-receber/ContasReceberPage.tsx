import { useState } from 'react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useContasReceber, useCreateContasReceber, useUpdateContasReceber, useDeleteContasReceber } from './hooks'
import { usePagamentos } from '../pagamento/hooks'
import { useStatusPagamentos } from '../status-pagamento/hooks'
import { ContaForm } from '../ContaForm'
import { ContaTable } from '../ContaTable'
import { ConfirmModal } from '../../../shared/components/ui/ConfirmModal'
import { traduzirTextoSistema } from '../../../shared/lib/system-text'
import type { ContasReceber } from './types'
import type { ContaFormData } from '../schemas'

export function ContasReceberPage() {
  const { t } = useTranslation('financeiro')
  const [editing, setEditing] = useState<ContasReceber | null>(null)
  const [deleting, setDeleting] = useState<ContasReceber | null>(null)

  const { data: contas = [], isLoading } = useContasReceber()
  const { data: formasPagamento = [] } = usePagamentos()
  const { data: statusList = [] } = useStatusPagamentos()
  const createMutation = useCreateContasReceber()
  const updateMutation = useUpdateContasReceber()
  const deleteMutation = useDeleteContasReceber()

  const isPending = createMutation.isPending || updateMutation.isPending

  function buildPayload(data: ContaFormData, omitValorTotal = false) {
    const payload: Record<string, unknown> = {
      descricao: data.descricao,
      valorPago: Number(data.valorPago),
      dataVencimento: data.dataVencimento,
      idPagamento: Number(data.idPagamento),
      idStatusPagamento: Number(data.idStatusPagamento),
    }
    if (!omitValorTotal) payload.valorTotal = Number(data.valorTotal)
    return payload
  }

  function handleSubmit(data: ContaFormData) {
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, data: buildPayload(data, !!editing.idVenda) },
        {
          onSuccess: () => { toast.success(t('conta.updated')); setEditing(null) },
          onError: () => toast.error(t('common.updateError')),
        },
      )
    } else {
      createMutation.mutate(buildPayload(data), {
        onSuccess: () => toast.success(t('conta.created')),
        onError: () => toast.error(t('common.createError')),
      })
    }
  }

  function handleEdit(conta: ContasReceber) {
    setEditing(conta)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleConfirmDelete() {
    if (!deleting) return
    deleteMutation.mutate(deleting.id, {
      onSuccess: () => {
        toast.success(t('conta.deleted'))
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
      <h1 className="text-2xl font-bold text-fg">{t('contasReceber.title')}</h1>
      <ContaForm
        title={t('contasReceber.formTitle')}
        formasPagamento={formasPagamento}
        statusList={statusList}
        onSubmit={handleSubmit}
        isPending={isPending}
        editing={editing}
        onNew={() => setEditing(null)}
      />
      <ContaTable
        title={t('contasReceber.title')}
        contas={contas}
        isLoading={isLoading}
        showLancamento
        onEdit={conta => handleEdit(conta as ContasReceber)}
        onDelete={conta => setDeleting(conta as ContasReceber)}
      />
      <ConfirmModal
        open={!!deleting}
        title={t('common.deleteTitle', { name: traduzirTextoSistema(deleting?.descricao) })}
        description={t('conta.deleteDescription')}
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}

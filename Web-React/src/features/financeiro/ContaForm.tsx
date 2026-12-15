import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { contaSchema, type ContaFormData } from './schemas'
import type { Pagamento } from './pagamento/types'
import type { StatusPagamento } from './status-pagamento/types'
import type { ContasPagar } from './contas-pagar/types'
import type { ContasReceber } from './contas-receber/types'
import Input from '../../shared/components/ui/Input'
import { DateInput } from '../../shared/components/ui/DateInput'
import { isTextoSistema, traduzirTextoSistema } from '../../shared/lib/system-text'
import Select from '../../shared/components/ui/Select'
import Button from '../../shared/components/ui/Button'
import { Card } from '../../shared/components/ui/Card'

interface ContaFormProps {
  title: string
  formasPagamento: Pagamento[]
  statusList: StatusPagamento[]
  onSubmit: (data: ContaFormData) => void
  isPending: boolean
  editing?: ContasPagar | ContasReceber | null
  onNew?: () => void
}

export function ContaForm({ title, formasPagamento, statusList, onSubmit, isPending, editing, onNew }: ContaFormProps) {
  const { t } = useTranslation('financeiro')
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<ContaFormData>({
    resolver: zodResolver(contaSchema),
    defaultValues: { dataVencimento: '' },
  })

  const valorTotalBloqueado = !!(editing && (editing as ContasReceber).idVenda)

  // Só espera o catálogo carregar quando a conta realmente tem forma/status vinculados --
  // senão, com o catálogo vazio (nada cadastrado ainda), o reset nunca dispararia e o
  // formulário inteiro ficaria em branco na edição.
  const aguardandoPagamento = !!editing?.pagamento?.id && formasPagamento.length === 0
  const aguardandoStatus = !!editing?.statusPagamento?.id && statusList.length === 0

  useEffect(() => {
    if (editing) {
      if (aguardandoPagamento || aguardandoStatus) return
      reset({
        descricao: traduzirTextoSistema(editing.descricao),
        valorTotal: editing.valorTotal,
        valorPago: editing.valorPago,
        dataVencimento: editing.dataVencimento?.slice(0, 10),
        idPagamento: String(editing.pagamento?.id ?? ''),
        idStatusPagamento: String(editing.statusPagamento?.id ?? ''),
      })
    } else {
      reset({ descricao: '', valorTotal: '', valorPago: '', dataVencimento: '', idPagamento: '', idStatusPagamento: '' })
    }
  // editing?.id detecta troca de registro sem re-disparar por refetch do restante do objeto
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing?.id, reset, aguardandoPagamento, aguardandoStatus])

  function handleFormSubmit(data: ContaFormData) {
    const original = editing?.descricao
    const manteveTextoSistema = !!original && isTextoSistema(original) && data.descricao === traduzirTextoSistema(original)
    onSubmit(manteveTextoSistema ? { ...data, descricao: original } : data)
    if (!editing) reset()
  }

  return (
    <Card title={editing ? t('common.editing', { name: traduzirTextoSistema(editing.descricao) }) : title}>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label={t('common.description')}
            placeholder={t('conta.form.descriptionPlaceholder')}
            error={errors.descricao?.message}
            {...register('descricao')}
          />
          <Controller
            control={control}
            name="dataVencimento"
            render={({ field }) => (
              <DateInput
                label={t('conta.form.dueDate')}
                error={errors.dataVencimento?.message}
                name={field.name}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Input
              label={t('conta.form.totalAmount')}
              type="number"
              step="0.01"
              placeholder={t('conta.form.amountPlaceholder')}
              error={errors.valorTotal?.message}
              readOnly={valorTotalBloqueado}
              className={valorTotalBloqueado ? 'bg-surface-muted cursor-not-allowed' : ''}
              {...register('valorTotal')}
            />
            {valorTotalBloqueado && (
              <p className="mt-1 text-xs text-fg-muted">{t('conta.form.totalAmountLocked')}</p>
            )}
          </div>
          <Input
            label={t('conta.form.paidAmount')}
            type="number"
            step="0.01"
            placeholder={t('conta.form.amountPlaceholder')}
            error={errors.valorPago?.message}
            {...register('valorPago')}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label={t('conta.form.paymentMethod')}
            placeholder={t('conta.form.selectPlaceholder')}
            options={formasPagamento.map(p => ({ value: p.id, label: p.descricao }))}
            error={errors.idPagamento?.message}
            {...register('idPagamento')}
          />
          <Select
            label={t('conta.form.paymentStatus')}
            placeholder={t('conta.form.selectPlaceholder')}
            options={statusList.map(s => ({ value: s.id, label: s.descricao }))}
            error={errors.idStatusPagamento?.message}
            {...register('idStatusPagamento')}
          />
        </div>
        <div className="flex gap-3">
          <Button type="submit" disabled={isPending}>
            {isPending ? t('common.saving') : editing ? t('common.update') : t('common.create')}
          </Button>
          {editing && onNew && (
            <Button type="button" variant="secondary" onClick={onNew}>{t('common.new')}</Button>
          )}
        </div>
      </form>
    </Card>
  )
}

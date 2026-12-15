import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { pagamentoSchema, type PagamentoFormData } from './schemas'
import type { Pagamento } from './types'
import Input from '../../../shared/components/ui/Input'
import Button from '../../../shared/components/ui/Button'
import { Card } from '../../../shared/components/ui/Card'

interface PagamentoFormProps {
  editing?: Pagamento | null
  onSubmit: (data: PagamentoFormData) => void
  onNew?: () => void
  isPending: boolean
}

export function PagamentoForm({ editing, onSubmit, onNew, isPending }: PagamentoFormProps) {
  const { t } = useTranslation('financeiro')
  const { register, handleSubmit, reset, formState: { errors } } = useForm<PagamentoFormData>({
    resolver: zodResolver(pagamentoSchema),
  })

  useEffect(() => {
    if (editing) {
      reset({ descricao: editing.descricao })
    } else {
      reset({ descricao: '' })
    }
  }, [editing, reset])

  function handleFormSubmit(data: PagamentoFormData) {
    onSubmit(data)
    if (!editing) reset()
  }

  return (
    <Card title={editing ? t('common.editing', { name: editing.descricao }) : t('pagamento.formTitle')}>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <Input
              label={t('common.description')}
              placeholder={t('pagamento.descriptionPlaceholder')}
              error={errors.descricao?.message}
              {...register('descricao')}
            />
          </div>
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

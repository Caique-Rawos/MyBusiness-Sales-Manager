import { useTranslation } from 'react-i18next'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FileText } from 'lucide-react'
import { vendaSchema, type VendaFormData } from './schemas'
import type { Cliente } from '../../clientes/types'
import Input from '../../../shared/components/ui/Input'
import { DateInput } from '../../../shared/components/ui/DateInput'
import Select from '../../../shared/components/ui/Select'
import Button from '../../../shared/components/ui/Button'
import { Card } from '../../../shared/components/ui/Card'

interface VendaFormProps {
  clientes: Cliente[]
  onSubmit: (data: VendaFormData) => void
  isPending: boolean
  onRelatorio: () => void
}

export function VendaForm({ clientes, onSubmit, isPending, onRelatorio }: VendaFormProps) {
  const { t } = useTranslation('vendas')
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<VendaFormData>({
    resolver: zodResolver(vendaSchema),
    defaultValues: { dataVenda: '' },
  })

  function handleFormSubmit(data: VendaFormData) {
    onSubmit(data)
    reset()
  }

  return (
    <Card title={t('venda.form.title')}>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label={t('venda.form.customer')}
            placeholder={t('venda.form.customerPlaceholder')}
            options={clientes.map(c => ({ value: c.id, label: c.nome }))}
            error={errors.selecionarCliente?.message}
            {...register('selecionarCliente')}
          />
          <Controller
            control={control}
            name="dataVenda"
            render={({ field }) => (
              <DateInput
                label={t('venda.form.date')}
                error={errors.dataVenda?.message}
                name={field.name}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          <Input label={t('venda.form.total')} value={t('venda.form.totalPlaceholder')} readOnly />
        </div>
        <div className="flex gap-3">
          <Button type="submit" disabled={isPending}>
            {isPending ? t('venda.form.submitting') : t('venda.form.submit')}
          </Button>
          <Button type="button" variant="secondary" onClick={onRelatorio}>
            <FileText size={16} />
            {t('venda.form.report')}
          </Button>
        </div>
      </form>
    </Card>
  )
}

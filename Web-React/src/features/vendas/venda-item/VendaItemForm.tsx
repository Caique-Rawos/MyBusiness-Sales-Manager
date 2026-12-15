import { useTranslation } from 'react-i18next'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { vendaItemSchema, type VendaItemFormData } from './schemas'
import type { Produto } from '../../produtos/types'
import Input from '../../../shared/components/ui/Input'
import Select from '../../../shared/components/ui/Select'
import Button from '../../../shared/components/ui/Button'
import { Card } from '../../../shared/components/ui/Card'

interface VendaItemFormProps {
  idVenda: number
  produtos: Produto[]
  onSubmit: (data: VendaItemFormData) => void
  isPending: boolean
}

export function VendaItemForm({ idVenda, produtos, onSubmit, isPending }: VendaItemFormProps) {
  const { t } = useTranslation('vendas')
  const { register, handleSubmit, reset, control, setValue, formState: { errors } } = useForm<VendaItemFormData>({
    resolver: zodResolver(vendaItemSchema),
    defaultValues: { selecionarProduto: '', valor_venda: '0', valor_desconto: '0', quantidade: '' },
  })

  const selectedProdutoId = useWatch({ control, name: 'selecionarProduto' })
  const valorVenda = useWatch({ control, name: 'valor_venda' })
  const valorDesconto = useWatch({ control, name: 'valor_desconto' })
  const quantidade = useWatch({ control, name: 'quantidade' })

  useEffect(() => {
    if (selectedProdutoId) {
      const produto = produtos.find(p => String(p.id) === selectedProdutoId)
      if (produto) {
        setValue('valor_venda', produto.valorVenda)
      }
    }
  }, [selectedProdutoId, produtos, setValue])

  const subTotal = (() => {
    const venda = parseFloat(valorVenda ?? '0') || 0
    const desconto = parseFloat(valorDesconto ?? '0') || 0
    const qtd = parseFloat(quantidade ?? '0') || 0
    return ((venda - desconto) * qtd).toFixed(2)
  })()

  function handleFormSubmit(data: VendaItemFormData) {
    onSubmit(data)
    reset()
  }

  return (
    <Card title={t('vendaItem.form.title')}>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label={t('vendaItem.form.saleCode')} value={idVenda} readOnly />
          <Select
            label={t('vendaItem.form.product')}
            placeholder={t('vendaItem.form.productPlaceholder')}
            options={produtos.map(p => ({ value: p.id, label: p.descricao }))}
            error={errors.selecionarProduto?.message}
            {...register('selecionarProduto')}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Input label={t('vendaItem.form.salePrice')} type="number" step="0.01" placeholder={t('vendaItem.form.amountPlaceholder')} {...register('valor_venda')} />
          <Input label={t('vendaItem.form.unitDiscount')} type="number" step="0.01" placeholder={t('vendaItem.form.amountPlaceholder')} {...register('valor_desconto')} />
          <Input label={t('vendaItem.form.quantity')} type="number" step="1" placeholder="1" error={errors.quantidade?.message} {...register('quantidade')} />
          <Input label={t('vendaItem.form.subtotal')} value={subTotal} readOnly />
        </div>
        <Button type="submit" disabled={isPending}>
          {isPending ? t('vendaItem.form.submitting') : t('vendaItem.form.submit')}
        </Button>
      </form>
    </Card>
  )
}

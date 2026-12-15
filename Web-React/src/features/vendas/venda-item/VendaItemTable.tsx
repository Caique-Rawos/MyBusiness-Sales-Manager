import { useTranslation } from 'react-i18next'
import { Trash2 } from 'lucide-react'
import type { VendaItem } from './types'
import { Table, Thead, Tbody, Th, Td, EmptyRow } from '../../../shared/components/ui/Table'
import { Card } from '../../../shared/components/ui/Card'
import Button from '../../../shared/components/ui/Button'
import { formatCurrency } from '../../../shared/lib/utils'

interface VendaItemTableProps {
  itens: VendaItem[]
  isLoading: boolean
  onDelete: (item: VendaItem) => void
}

export function VendaItemTable({ itens, isLoading, onDelete }: VendaItemTableProps) {
  const { t } = useTranslation('vendas')
  return (
    <Card title={t('vendaItem.table.title')}>
      <Table>
        <Thead>
          <tr>
            <Th>{t('vendaItem.table.code')}</Th>
            <Th>{t('vendaItem.table.product')}</Th>
            <Th>{t('vendaItem.table.unitPrice')}</Th>
            <Th>{t('vendaItem.table.unitDiscount')}</Th>
            <Th>{t('vendaItem.table.quantity')}</Th>
            <Th>{t('vendaItem.table.subtotal')}</Th>
            <Th className="whitespace-nowrap">{t('vendaItem.table.actions')}</Th>
          </tr>
        </Thead>
        <Tbody>
          {isLoading && <EmptyRow cols={7} message={t('common:loading')} />}
          {!isLoading && itens.length === 0 && <EmptyRow cols={7} />}
          {!isLoading && itens.map(item => (
            <tr key={item.id}>
              <Td>{item.id}</Td>
              <Td>{item.produto?.descricao ?? '-'}</Td>
              <Td>{formatCurrency(item.precoUnitario)}</Td>
              <Td>{formatCurrency(item.desconto)}</Td>
              <Td>{item.quantidade}</Td>
              <Td>{formatCurrency(item.subTotal)}</Td>
              <Td>
                <Button size="sm" variant="ghost" onClick={() => onDelete(item)} title={t('vendaItem.table.delete')} className="text-red-500 hover:text-red-700">
                  <Trash2 size={14} />
                </Button>
              </Td>
            </tr>
          ))}
        </Tbody>
      </Table>
    </Card>
  )
}

import { useTranslation } from 'react-i18next'
import { Plus, Receipt, Trash2 } from 'lucide-react'
import type { Venda } from './types'
import { Table, Thead, Tbody, Th, Td, EmptyRow } from '../../../shared/components/ui/Table'
import Button from '../../../shared/components/ui/Button'
import { Card } from '../../../shared/components/ui/Card'
import { formatCurrency, formatDate } from '../../../shared/lib/utils'

interface VendaTableProps {
  vendas: Venda[]
  isLoading: boolean
  onAddItens: (id: number) => void
  onCupom: (id: number) => void
  onDelete: (venda: Venda) => void
}

export function VendaTable({ vendas, isLoading, onAddItens, onCupom, onDelete }: VendaTableProps) {
  const { t } = useTranslation('vendas')
  return (
    <Card title={t('venda.table.title')}>
      <Table>
        <Thead>
          <tr>
            <Th>{t('venda.table.code')}</Th>
            <Th>{t('venda.table.customer')}</Th>
            <Th>{t('venda.table.total')}</Th>
            <Th>{t('venda.table.date')}</Th>
            <Th className="whitespace-nowrap">{t('venda.table.actions')}</Th>
          </tr>
        </Thead>
        <Tbody>
          {isLoading && <EmptyRow cols={5} message={t('common:loading')} />}
          {!isLoading && vendas.length === 0 && <EmptyRow cols={5} />}
          {!isLoading && vendas.map(venda => (
            <tr key={venda.id}>
              <Td>{venda.id}</Td>
              <Td>{venda.cliente?.nome ?? '-'}</Td>
              <Td>{formatCurrency(venda.totalVenda)}</Td>
              <Td>{formatDate(venda.dataVenda)}</Td>
              <Td>
                <div className="flex items-center gap-1">
                  <Button type="button" variant="secondary" size="sm" onClick={() => onAddItens(venda.id)} title={t('venda.table.manageItems')}>
                    <Plus size={14} />
                    {t('venda.table.items')}
                  </Button>
                  <Button type="button" variant="secondary" size="sm" onClick={() => onCupom(venda.id)} title={t('venda.table.viewReceipt')}>
                    <Receipt size={14} />
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => onDelete(venda)} title={t('venda.table.delete')} className="text-red-500 hover:text-red-700">
                    <Trash2 size={14} />
                  </Button>
                </div>
              </Td>
            </tr>
          ))}
        </Tbody>
      </Table>
    </Card>
  )
}

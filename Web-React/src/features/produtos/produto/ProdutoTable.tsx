import { Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Produto } from './types'
import { Card } from '../../../shared/components/ui/Card'
import Button from '../../../shared/components/ui/Button'
import { Table, Thead, Tbody, Th, Td, EmptyRow } from '../../../shared/components/ui/Table'
import { formatCurrency } from '../../../shared/lib/utils'

interface ProdutoTableProps {
  produtos: Produto[]
  isLoading: boolean
  onEdit: (produto: Produto) => void
  onDelete: (produto: Produto) => void
}

export function ProdutoTable({ produtos, isLoading, onEdit, onDelete }: ProdutoTableProps) {
  const { t } = useTranslation('produtos')
  return (
    <Card title={t('produto.listTitle')}>
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <Table>
          <Thead>
            <tr>
              <Th>{t('table.code')}</Th>
              <Th>{t('table.description')}</Th>
              <Th>{t('produto.columns.cost')}</Th>
              <Th>{t('produto.columns.sale')}</Th>
              <Th>{t('produto.columns.stock')}</Th>
              <Th>{t('produto.columns.category')}</Th>
              <Th className="whitespace-nowrap">{t('table.actions')}</Th>
            </tr>
          </Thead>
          <Tbody>
            {produtos.length === 0 ? (
              <EmptyRow cols={7} />
            ) : (
              produtos.map(p => (
                <tr key={p.id} className="hover:bg-surface-subtle">
                  <Td className="font-medium text-fg">{p.id}</Td>
                  <Td>{p.descricao}</Td>
                  <Td>{formatCurrency(p.valorCusto)}</Td>
                  <Td>{formatCurrency(p.valorVenda)}</Td>
                  <Td>{p.estoque}</Td>
                  <Td>{p.categoria?.descricao}</Td>
                  <Td>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => onEdit(p)} title={t('table.edit')}>
                        <Pencil size={14} />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => onDelete(p)} title={t('table.delete')} className="text-red-500 hover:text-red-700 dark:hover:text-red-400">
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </Td>
                </tr>
              ))
            )}
          </Tbody>
        </Table>
      )}
    </Card>
  )
}

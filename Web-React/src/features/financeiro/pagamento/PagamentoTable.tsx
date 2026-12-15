import { Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Pagamento } from './types'
import { Table, Thead, Tbody, Th, Td, EmptyRow } from '../../../shared/components/ui/Table'
import { Card } from '../../../shared/components/ui/Card'
import Button from '../../../shared/components/ui/Button'

interface PagamentoTableProps {
  pagamentos: Pagamento[]
  isLoading: boolean
  onEdit: (pagamento: Pagamento) => void
  onDelete: (pagamento: Pagamento) => void
}

export function PagamentoTable({ pagamentos, isLoading, onEdit, onDelete }: PagamentoTableProps) {
  const { t } = useTranslation('financeiro')
  return (
    <Card title={t('pagamento.title')}>
      <Table>
        <Thead>
          <tr>
            <Th>{t('common.code')}</Th>
            <Th>{t('common.description')}</Th>
            <Th className="whitespace-nowrap">{t('common.actions')}</Th>
          </tr>
        </Thead>
        <Tbody>
          {isLoading && <EmptyRow cols={3} message={t('common:loading')} />}
          {!isLoading && pagamentos.length === 0 && <EmptyRow cols={3} />}
          {!isLoading && pagamentos.map(p => (
            <tr key={p.id} className="hover:bg-surface-subtle">
              <Td>{p.id}</Td>
              <Td>{p.descricao}</Td>
              <Td>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => onEdit(p)} title={t('common.edit')}>
                    <Pencil size={14} />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => onDelete(p)} title={t('common.delete')} className="text-red-500 hover:text-red-700 dark:hover:text-red-400">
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

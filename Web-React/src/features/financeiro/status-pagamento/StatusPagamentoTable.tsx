import { Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { StatusPagamento } from './types'
import { Badge } from '../../../shared/components/ui/Badge'
import { Table, Thead, Tbody, Th, Td, EmptyRow } from '../../../shared/components/ui/Table'
import { Card } from '../../../shared/components/ui/Card'
import Button from '../../../shared/components/ui/Button'

interface StatusPagamentoTableProps {
  statusList: StatusPagamento[]
  isLoading: boolean
  onEdit: (status: StatusPagamento) => void
  onDelete: (status: StatusPagamento) => void
}

export function StatusPagamentoTable({ statusList, isLoading, onEdit, onDelete }: StatusPagamentoTableProps) {
  const { t } = useTranslation('financeiro')
  return (
    <Card title={t('statusPagamento.title')}>
      <Table>
        <Thead>
          <tr>
            <Th>{t('common.code')}</Th>
            <Th>{t('common.description')}</Th>
            <Th>{t('statusPagamento.color')}</Th>
            <Th className="whitespace-nowrap">{t('common.actions')}</Th>
          </tr>
        </Thead>
        <Tbody>
          {isLoading && <EmptyRow cols={4} message={t('common:loading')} />}
          {!isLoading && statusList.length === 0 && <EmptyRow cols={4} />}
          {!isLoading && statusList.map(s => (
            <tr key={s.id} className="hover:bg-surface-subtle">
              <Td>{s.id}</Td>
              <Td>
                <Badge color={s.cor}>{s.descricao}</Badge>
              </Td>
              <Td>
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-4 w-4 rounded-full border border-line"
                    style={{ backgroundColor: s.cor }}
                  />
                  <span className="text-xs text-fg-muted font-mono">{s.cor}</span>
                </div>
              </Td>
              <Td>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => onEdit(s)} title={t('common.edit')}>
                    <Pencil size={14} />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => onDelete(s)} title={t('common.delete')} className="text-red-500 hover:text-red-700 dark:hover:text-red-400">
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

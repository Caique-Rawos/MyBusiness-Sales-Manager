import { Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Papel } from './types'
import { Card } from '../../../shared/components/ui/Card'
import { traduzirTextoSistema } from '../../../shared/lib/system-text'
import Button from '../../../shared/components/ui/Button'
import { Badge } from '../../../shared/components/ui/Badge'
import { Table, Thead, Tbody, Th, Td, EmptyRow } from '../../../shared/components/ui/Table'

interface PapelTableProps {
  papeis: Papel[]
  isLoading: boolean
  onEdit: (papel: Papel) => void
  onDelete: (papel: Papel) => void
}

export function PapelTable({ papeis, isLoading, onEdit, onDelete }: PapelTableProps) {
  const { t } = useTranslation('usuarios')
  return (
    <Card title={t('papel.tableTitle')}>
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <Table>
          <Thead>
            <tr>
              <Th>{t('papel.tableName')}</Th>
              <Th>{t('papel.permissions')}</Th>
              <Th className="whitespace-nowrap">{t('papel.tableActions')}</Th>
            </tr>
          </Thead>
          <Tbody>
            {papeis.length === 0 ? (
              <EmptyRow cols={3} />
            ) : (
              papeis.map(papel => (
                <tr key={papel.id} className="hover:bg-surface-subtle">
                  <Td className="font-medium text-fg">{traduzirTextoSistema(papel.nome)}</Td>
                  <Td>
                    <Badge>{t('papel.permissionCount', { count: papel.permissoes.length })}</Badge>
                  </Td>
                  <Td>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => onEdit(papel)} title={t('actions.edit')}>
                        <Pencil size={14} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDelete(papel)}
                        title={t('actions.delete')}
                        className="text-red-500 hover:text-red-700 dark:hover:text-red-400"
                      >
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

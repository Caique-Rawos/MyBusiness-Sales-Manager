import { Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Cliente } from './types'
import { Card } from '../../shared/components/ui/Card'
import Button from '../../shared/components/ui/Button'
import { Table, Thead, Tbody, Th, Td, EmptyRow } from '../../shared/components/ui/Table'
import { formatCpfCnpj } from '../../shared/lib/utils'

interface ClienteTableProps {
  clientes: Cliente[]
  isLoading: boolean
  onEdit: (cliente: Cliente) => void
  onDelete: (cliente: Cliente) => void
}

export function ClienteTable({ clientes, isLoading, onEdit, onDelete }: ClienteTableProps) {
  const { t } = useTranslation('clientes')
  return (
    <Card title={t('table.title')}>
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <Table>
          <Thead>
            <tr>
              <Th>{t('table.code')}</Th>
              <Th>{t('table.name')}</Th>
              <Th>{t('table.document')}</Th>
              <Th className="whitespace-nowrap">{t('table.actions')}</Th>
            </tr>
          </Thead>
          <Tbody>
            {clientes.length === 0 ? (
              <EmptyRow cols={4} />
            ) : (
              clientes.map(c => (
                <tr key={c.id} className="hover:bg-surface-subtle">
                  <Td className="font-medium text-fg">{c.id}</Td>
                  <Td>{c.nome}</Td>
                  <Td>{formatCpfCnpj(c.cpfCnpj)}</Td>
                  <Td>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => onEdit(c)} title={t('table.edit')}>
                        <Pencil size={14} />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => onDelete(c)} title={t('table.delete')} className="text-red-500 hover:text-red-700 dark:hover:text-red-400">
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

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMovimentosEstoque } from './hooks'
import { useProdutos } from '../produto/hooks'
import { Card } from '../../../shared/components/ui/Card'
import { Badge } from '../../../shared/components/ui/Badge'
import { Table, Thead, Tbody, Th, Td, EmptyRow } from '../../../shared/components/ui/Table'
import Input from '../../../shared/components/ui/Input'
import Select from '../../../shared/components/ui/Select'
import { formatDate } from '../../../shared/lib/utils'
import type { FiltroEstoque, TipoMovimento } from './types'

const TIPO_CONFIG: Record<TipoMovimento, { labelKey: string; color: string }> = {
  ENTRADA:      { labelKey: 'estoque.types.entrada',      color: '#16a34a' },
  SAIDA:        { labelKey: 'estoque.types.saida',        color: '#dc2626' },
  ESTORNO_SAIDA:{ labelKey: 'estoque.types.estornoSaida', color: '#d97706' },
}

export function EstoquePage() {
  const { t } = useTranslation('produtos')
  const [filtro, setFiltro] = useState<FiltroEstoque>({})

  const { data: movimentos = [], isLoading } = useMovimentosEstoque(filtro)
  const { data: produtos = [] } = useProdutos()

  function handleFiltro(campo: keyof FiltroEstoque, valor: string) {
    setFiltro(prev => ({
      ...prev,
      [campo]: campo === 'idProduto' ? (valor ? Number(valor) : undefined) : (valor || undefined),
    }))
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t('estoque.title')}</h1>

      <Card title={t('estoque.filters')}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label={t('estoque.startDate')}
            type="date"
            value={filtro.dataInicio ?? ''}
            onChange={e => handleFiltro('dataInicio', e.target.value)}
          />
          <Input
            label={t('estoque.endDate')}
            type="date"
            value={filtro.dataFim ?? ''}
            onChange={e => handleFiltro('dataFim', e.target.value)}
          />
          <Select
            label={t('estoque.product')}
            placeholder={t('estoque.allProducts')}
            options={produtos.map(p => ({ value: p.id, label: p.descricao }))}
            value={filtro.idProduto ?? ''}
            onChange={e => handleFiltro('idProduto', e.target.value)}
          />
        </div>
      </Card>

      <Card title={t('estoque.movementsTitle')}>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        ) : (
          <Table>
            <Thead>
              <tr>
                <Th>{t('table.code')}</Th>
                <Th>{t('estoque.columns.product')}</Th>
                <Th>{t('estoque.columns.type')}</Th>
                <Th>{t('estoque.columns.quantity')}</Th>
                <Th>{t('estoque.columns.sale')}</Th>
                <Th>{t('estoque.columns.date')}</Th>
              </tr>
            </Thead>
            <Tbody>
              {movimentos.length === 0 ? (
                <EmptyRow cols={6} />
              ) : (
                movimentos.map(m => {
                  const tipo = TIPO_CONFIG[m.tipo]
                  return (
                    <tr key={m.id} className="hover:bg-surface-subtle">
                      <Td className="font-medium text-fg">{m.id}</Td>
                      <Td>{m.produto?.descricao ?? `#${m.idProduto}`}</Td>
                      <Td>
                        <Badge color={tipo.color}>{t(tipo.labelKey)}</Badge>
                      </Td>
                      <Td>{m.quantidade}</Td>
                      <Td>{m.idVenda ? `#${m.idVenda}` : '—'}</Td>
                      <Td>{formatDate(m.dataMovimento)}</Td>
                    </tr>
                  )
                })
              )}
            </Tbody>
          </Table>
        )}
      </Card>
    </div>
  )
}

import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Printer } from 'lucide-react'
import { useRelatorioData } from '../venda/hooks'
import { Table, Thead, Tbody, Th, Td, EmptyRow } from '../../../shared/components/ui/Table'
import Button from '../../../shared/components/ui/Button'
import { Card } from '../../../shared/components/ui/Card'
import { formatCurrency, formatDate } from '../../../shared/lib/utils'

export function RelatorioDataPage() {
  const { t } = useTranslation('vendas')
  const [params] = useSearchParams()
  const dataInicio = params.get('dataInicio') ?? ''
  const dataFinal = params.get('dataFinal') ?? ''

  const { data, isLoading } = useRelatorioData(dataInicio, dataFinal)
  const datas = data?.datas ?? []
  const total = data?.totalVendas ?? 0

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-2xl font-bold text-fg">
          {t('relatorios.date.title', { start: formatDate(dataInicio), end: formatDate(dataFinal) })}
        </h1>
        <Button type="button" variant="secondary" onClick={() => window.print()}>
          <Printer size={16} />
          {t('relatorios.print')}
        </Button>
      </div>

      <Card title={t('relatorios.date.summary')}>
        <Table>
          <Thead>
            <tr>
              <Th>{t('relatorios.columns.date')}</Th>
              <Th>{t('relatorios.columns.customersCount')}</Th>
              <Th>{t('relatorios.columns.total')}</Th>
            </tr>
          </Thead>
          <Tbody>
            {isLoading && <EmptyRow cols={3} message={t('common:loading')} />}
            {!isLoading && datas.length === 0 && <EmptyRow cols={3} message={t('relatorios.empty')} />}
            {!isLoading && datas.map(d => (
              <tr key={d.data}>
                <Td>{formatDate(d.data)}</Td>
                <Td>{d.contagemCliente}</Td>
                <Td>{formatCurrency(d.totalVendas)}</Td>
              </tr>
            ))}
          </Tbody>
        </Table>
      </Card>

      {!isLoading && datas.length > 0 && (
        <div className="flex justify-end">
          <p className="text-base font-bold text-fg">{t('relatorios.grandTotal', { total: formatCurrency(total) })}</p>
        </div>
      )}
    </div>
  )
}

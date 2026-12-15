import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import type { PrevisaoVenda } from './types'
import { Card } from '../../shared/components/ui/Card'
import { formatCurrency } from '../../shared/lib/utils'
import { simboloMoeda } from '../../shared/lib/moeda'

interface SalesChartProps {
  data: PrevisaoVenda[]
}

interface ChartPoint {
  mes: string
  historico: number | null
  previsao: number | null
  qtdHistorico: number | null
  qtdPrevisao: number | null
  isTransicao: boolean
}

const MESES = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const DATA_KEYS_QTD = ['qtdHistorico', 'qtdPrevisao']
const DATA_KEYS_PREVISAO = ['previsao', 'qtdPrevisao']

function formatMes(mes: string, t: TFunction<'dashboard'>) {
  const [m, y] = mes.split('-')
  return `${t(`chart.months.${MESES[Number(m) - 1]}`)}/${y.slice(2)}`
}

interface TooltipLinha {
  dataKey?: unknown
  name?: string
  value?: number | null
  color?: string
  payload?: Partial<ChartPoint>
}

interface SalesChartTooltipProps {
  active?: boolean
  payload?: TooltipLinha[]
  label?: string | number
}

export function SalesChartTooltip({ active, payload, label }: SalesChartTooltipProps) {
  if (!active || !payload?.length) return null
  const linhas = payload[0]?.payload?.isTransicao
    ? payload.filter(entry => !DATA_KEYS_PREVISAO.includes(String(entry.dataKey)))
    : payload
  return (
    <div className="rounded-lg border border-line bg-surface p-3 shadow-lg text-sm">
      <p className="font-semibold text-fg-soft mb-2">{label}</p>
      {linhas.map(entry => (
        <p key={String(entry.dataKey)} style={{ color: entry.color }} className="flex justify-between gap-4">
          <span>{entry.name}:</span>
          <span className="font-medium">
            {DATA_KEYS_QTD.includes(String(entry.dataKey)) ? entry.value : formatCurrency(entry.value ?? 0)}
          </span>
        </p>
      ))}
    </div>
  )
}

export function SalesChart({ data }: SalesChartProps) {
  const { t } = useTranslation('dashboard')
  const primeiraPrevisaoIdx = data.findIndex(d => d.isPrevisao)

  const chartData: ChartPoint[] = data.map((d, i) => {
    const isTransicao = i === primeiraPrevisaoIdx - 1
    return {
      mes: formatMes(d.mes, t),
      historico: !d.isPrevisao || isTransicao ? d.valorTotal : null,
      previsao: d.isPrevisao || isTransicao ? d.valorTotal : null,
      qtdHistorico: !d.isPrevisao || isTransicao ? d.quantidadeVendas : null,
      qtdPrevisao: d.isPrevisao || isTransicao ? d.quantidadeVendas : null,
      isTransicao,
    }
  })

  const mesTransicao = primeiraPrevisaoIdx > 0 ? formatMes(data[primeiraPrevisaoIdx - 1].mes, t) : null

  return (
    <Card title={t('chart.title')}>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
            <YAxis
              yAxisId="valor"
              tickFormatter={v => `${simboloMoeda()} ${(v / 1000).toFixed(0)}k`}
              tick={{ fontSize: 11 }}
              width={60}
            />
            <YAxis
              yAxisId="qtd"
              orientation="right"
              tick={{ fontSize: 11 }}
              width={30}
            />
            <Tooltip content={<SalesChartTooltip />} />
            <Legend
              content={() => (
                <div className="flex justify-center gap-5 text-xs text-fg-secondary mt-1">
                  {[
                    { label: t('chart.history'), color: '#3b82f6', dashed: false },
                    { label: t('chart.historyQty'), color: '#10b981', dashed: false },
                    { label: t('chart.forecast'), color: '#f59e0b', dashed: true },
                    { label: t('chart.forecastQty'), color: '#84cc16', dashed: true },
                  ].map(({ label, color, dashed }) => (
                    <span key={label} className="flex items-center gap-1.5">
                      <svg width="20" height="10">
                        <line
                          x1="0" y1="5" x2="20" y2="5"
                          stroke={color}
                          strokeWidth="2"
                          strokeDasharray={dashed ? '5 3' : 'none'}
                        />
                      </svg>
                      {label}
                    </span>
                  ))}
                </div>
              )}
            />
            {mesTransicao && (
              <ReferenceLine
                x={mesTransicao}
                yAxisId="valor"
                stroke="#94a3b8"
                strokeDasharray="4 4"
                label={{ value: t('chart.forecast'), position: 'insideTopRight', fontSize: 11, fill: '#94a3b8', offset: 4 }}
              />
            )}
            <Area
              yAxisId="valor"
              type="monotone"
              dataKey="historico"
              name={t('chart.history')}
              stroke="#3b82f6"
              fill="#3b82f615"
              strokeWidth={2}
              dot={{ r: 3 }}
              connectNulls={false}
            />
            <Line
              yAxisId="qtd"
              type="monotone"
              dataKey="qtdHistorico"
              name={t('chart.historyQty')}
              stroke="#10b981"
              strokeWidth={1.5}
              dot={false}
              connectNulls={false}
            />
            <Line
              yAxisId="valor"
              type="monotone"
              dataKey="previsao"
              name={t('chart.forecast')}
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="6 3"
              dot={{ r: 3 }}
              connectNulls={false}
            />
            <Line
              yAxisId="qtd"
              type="monotone"
              dataKey="qtdPrevisao"
              name={t('chart.forecastQty')}
              stroke="#84cc16"
              strokeWidth={1.5}
              strokeDasharray="6 3"
              dot={false}
              connectNulls={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SalesChartTooltip } from './SalesChart'

function linha(dataKey: string, name: string, value: number, isTransicao: boolean) {
  return { dataKey, name, value, color: '#000', payload: { isTransicao } }
}

describe('SalesChartTooltip', () => {
  it('should show only the history values for the current month, where the forecast line starts', () => {
    render(
      <SalesChartTooltip
        active
        label="Dez/26"
        payload={[
          linha('historico', 'Histórico', 120, true),
          linha('qtdHistorico', 'Qtd. Histórico', 3, true),
          linha('previsao', 'Previsão', 120, true),
          linha('qtdPrevisao', 'Qtd. Previsão', 3, true),
        ]}
      />,
    )

    expect(screen.getByText('Histórico:')).toBeInTheDocument()
    expect(screen.getByText('Qtd. Histórico:')).toBeInTheDocument()
    expect(screen.queryByText(/Previsão/)).not.toBeInTheDocument()
  })

  it('should show the forecast values for the forecast months', () => {
    render(
      <SalesChartTooltip
        active
        label="Jan/27"
        payload={[linha('previsao', 'Previsão', 130, false), linha('qtdPrevisao', 'Qtd. Previsão', 4, false)]}
      />,
    )

    expect(screen.getByText('Previsão:')).toBeInTheDocument()
    expect(screen.getByText('Qtd. Previsão:')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
  })

  it('should render nothing when not hovering', () => {
    const { container } = render(<SalesChartTooltip active={false} payload={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { PontoCalendario } from './PontoCalendario'

describe('PontoCalendario', () => {
  it('should render each day with its marcacoes', () => {
    render(
      <PontoCalendario
        dias={[
          { data: new Date(2026, 2, 2), marcacoes: [] },
          {
            data: new Date(2026, 2, 3),
            marcacoes: [
              { tipo: 'entrada', horario: new Date(2026, 2, 3, 8, 5) },
              { tipo: 'saida', horario: new Date(2026, 2, 3, 12, 0) },
            ],
          },
        ]}
      />,
    )

    const vazio = screen.getByRole('region', { name: '02/mar' })
    expect(within(vazio).getByText('segunda-feira')).toBeInTheDocument()
    expect(within(vazio).queryAllByRole('listitem')).toHaveLength(0)

    const [entrada, saida] = within(screen.getByRole('region', { name: '03/mar' })).getAllByRole('listitem')
    expect(within(entrada).getByText('Entrada')).toBeInTheDocument()
    expect(within(entrada).getByText('08:05')).toBeInTheDocument()
    expect(within(saida).getByText('Saída')).toBeInTheDocument()
    expect(within(saida).getByText('12:00')).toBeInTheDocument()
  })
})

import { describe, expect, it } from 'vitest'
import { montarSemana } from './semana'

const hoje = new Date(2026, 2, 3, 15, 0)

function ponto(horario: Date) {
  return { timestamp: horario.toISOString() }
}

describe('montarSemana', () => {
  it('should return the last 7 days ending today, across month boundaries', () => {
    const dias = montarSemana([], hoje)

    expect(dias.map(d => d.data.getDate())).toEqual([25, 26, 27, 28, 1, 2, 3])
    expect(dias.every(d => d.marcacoes.length === 0)).toBe(true)
  })

  it('should sort each day and alternate entrada/saida, restarting every day', () => {
    const dias = montarSemana(
      [
        ponto(new Date(2026, 2, 3, 8, 5)),
        ponto(new Date(2026, 2, 2, 13, 0)),
        ponto(new Date(2026, 2, 2, 12, 0)),
        ponto(new Date(2026, 2, 2, 8, 0)),
      ],
      hoje,
    )

    expect(dias[5].marcacoes.map(m => [m.tipo, m.horario.getHours()])).toEqual([
      ['entrada', 8],
      ['saida', 12],
      ['entrada', 13],
    ])
    expect(dias[6].marcacoes.map(m => m.tipo)).toEqual(['entrada'])
  })

  it('should group by local day and ignore pontos outside the week', () => {
    const dias = montarSemana(
      [
        ponto(new Date(2026, 1, 24, 23, 59)),
        ponto(new Date(2026, 1, 25, 0, 0)),
        ponto(new Date(2026, 2, 2, 23, 59)),
      ],
      hoje,
    )

    expect(dias.map(d => d.marcacoes.length)).toEqual([1, 0, 0, 0, 0, 1, 0])
  })
})

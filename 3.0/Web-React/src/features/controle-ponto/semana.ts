import type { DiaPonto, Ponto } from './types'

const DIAS_EXIBIDOS = 7

export function montarSemana(pontos: Ponto[], hoje = new Date()): DiaPonto[] {
  const horarios = pontos
    .map(ponto => new Date(ponto.timestamp))
    .sort((a, b) => a.getTime() - b.getTime())

  return Array.from({ length: DIAS_EXIBIDOS }, (_, indice) => {
    const data = new Date(
      hoje.getFullYear(),
      hoje.getMonth(),
      hoje.getDate() - (DIAS_EXIBIDOS - 1) + indice,
    )

    return {
      data,
      marcacoes: horarios
        .filter(horario => horario.toDateString() === data.toDateString())
        .map((horario, i) => ({ tipo: i % 2 === 0 ? 'entrada' : 'saida', horario })),
    }
  })
}

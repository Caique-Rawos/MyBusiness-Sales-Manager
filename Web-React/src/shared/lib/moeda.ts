import i18n from '../i18n'

export const MOEDAS = ['BRL', 'USD', 'EUR'] as const
export type Moeda = (typeof MOEDAS)[number]

export const MOEDA_PADRAO: Moeda = 'BRL'

const SIMBOLO_PADRAO: Record<Moeda, string> = { BRL: 'R$', USD: 'US$', EUR: '€' }
const ESPACO = ' '

let moedaAtual: Moeda = MOEDA_PADRAO

export function isMoeda(valor: unknown): valor is Moeda {
  return MOEDAS.includes(valor as Moeda)
}

export function definirMoeda(moeda: unknown): void {
  moedaAtual = isMoeda(moeda) ? moeda : MOEDA_PADRAO
}

export function getMoeda(): Moeda {
  return moedaAtual
}

function partes(valor: number, locale: string): Intl.NumberFormatPart[] {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: moedaAtual })
    .formatToParts(valor)
    .map(parte =>
      parte.type === 'currency' && parte.value === moedaAtual ? { ...parte, value: SIMBOLO_PADRAO[moedaAtual] } : parte,
    )
}

export function simboloMoeda(locale: string = i18n.language): string {
  return partes(0, locale).find(parte => parte.type === 'currency')?.value ?? SIMBOLO_PADRAO[moedaAtual]
}

export function formatarMoeda(valor: number, locale: string = i18n.language): string {
  const lista = partes(valor, locale)
  return lista
    .map((parte, i) => {
      if (parte.type !== 'currency') return parte.value
      const antes = lista[i - 1]
      const depois = lista[i + 1]
      const espacoAntes = antes && antes.type !== 'literal' && antes.type !== 'minusSign' ? ESPACO : ''
      const espacoDepois = depois && depois.type !== 'literal' ? ESPACO : ''
      return `${espacoAntes}${parte.value}${espacoDepois}`
    })
    .join('')
}

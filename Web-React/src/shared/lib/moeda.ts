import i18n from '../i18n'

export const MOEDAS = ['BRL', 'USD', 'EUR'] as const
export type Moeda = (typeof MOEDAS)[number]

export const MOEDA_PADRAO: Moeda = 'BRL'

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

export function simboloMoeda(locale: string = i18n.language): string {
  return (
    new Intl.NumberFormat(locale, { style: 'currency', currency: moedaAtual })
      .formatToParts(0)
      .find(parte => parte.type === 'currency')?.value ?? moedaAtual
  )
}

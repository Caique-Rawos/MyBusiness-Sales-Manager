import { afterEach, describe, expect, it } from 'vitest'
import i18n from '../i18n'
import { definirMoeda, getMoeda, isMoeda, simboloMoeda } from './moeda'
import { formatCurrency } from './utils'

describe('moeda', () => {
  afterEach(async () => {
    definirMoeda('BRL')
    await i18n.changeLanguage('pt-BR')
  })

  it('should accept only the supported currencies', () => {
    expect(isMoeda('USD')).toBe(true)
    expect(isMoeda('JPY')).toBe(false)
  })

  it('should fall back to BRL for an unknown value', () => {
    definirMoeda('JPY')
    expect(getMoeda()).toBe('BRL')
  })

  it('should format amounts in the store currency, using the active language', async () => {
    definirMoeda('USD')
    expect(formatCurrency(1234.5).replace(/\s/g, ' ')).toBe('US$ 1.234,50')

    await i18n.changeLanguage('en')
    expect(formatCurrency(1234.5).replace(/\s/g, ' ')).toBe('$ 1,234.50')

    definirMoeda('EUR')
    expect(formatCurrency(1234.5).replace(/\s/g, ' ')).toBe('€ 1,234.50')
  })

  it('should always separate the symbol from the value, before or after it', async () => {
    await i18n.changeLanguage('en')
    expect(formatCurrency(-50).replace(/\s/g, ' ')).toBe('-R$ 50.00')

    await i18n.changeLanguage('es')
    expect(formatCurrency(1234.5).replace(/\s/g, ' ')).toBe('1234,50 R$')
    definirMoeda('EUR')
    expect(formatCurrency(1234.5).replace(/\s/g, ' ')).toBe('1234,50 €')
  })

  it('should show R$ instead of the currency code where the language has no symbol for it', async () => {
    await i18n.changeLanguage('es')
    expect(simboloMoeda()).toBe('R$')
  })

  it('should let the caller force the locale (cupom fiscal)', async () => {
    definirMoeda('EUR')
    await i18n.changeLanguage('en')
    expect(formatCurrency(10, 'pt-BR').replace(/\s/g, ' ')).toBe('€ 10,00')
  })

  it('should expose the symbol of the store currency', () => {
    expect(simboloMoeda()).toBe('R$')
    definirMoeda('EUR')
    expect(simboloMoeda()).toBe('€')
  })
})

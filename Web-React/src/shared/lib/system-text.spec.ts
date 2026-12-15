import { describe, expect, it } from 'vitest'
import i18n from '../i18n'
import { isTextoSistema, traduzirTextoSistema } from './system-text'

describe('system-text', () => {
  it('should translate a system tag in the active language', async () => {
    expect(traduzirTextoSistema('i18n:SALE_ENTRY')).toBe('Lançamento de Venda')
    await i18n.changeLanguage('en')
    expect(traduzirTextoSistema('i18n:SALE_ENTRY')).toBe('Sale entry')
  })

  it('should keep text typed by the user as is', () => {
    expect(isTextoSistema('Aluguel de março')).toBe(false)
    expect(traduzirTextoSistema('Aluguel de março')).toBe('Aluguel de março')
  })

  it('should show an unknown tag unchanged instead of failing', () => {
    expect(traduzirTextoSistema('i18n:SOMETHING_NEW')).toBe('i18n:SOMETHING_NEW')
  })

  it('should return an empty string for a missing value', () => {
    expect(traduzirTextoSistema(undefined)).toBe('')
  })
})

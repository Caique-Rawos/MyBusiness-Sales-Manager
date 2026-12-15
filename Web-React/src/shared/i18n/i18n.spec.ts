import { afterEach, describe, expect, it } from 'vitest'
import i18n, { montarRecursos, mudarIdioma } from '.'
import { IDIOMA_STORAGE_KEY, IDIOMAS } from './idioma'

function chaves(objeto: unknown, prefixo = ''): string[] {
  if (typeof objeto !== 'object' || objeto === null) return [prefixo]
  return Object.entries(objeto).flatMap(([chave, valor]) => chaves(valor, prefixo ? `${prefixo}.${chave}` : chave))
}

describe('i18n', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('should map shared files to "common" and feature files to the feature namespace', () => {
    const recursos = montarRecursos({
      './locales/en.json': { a: 'A' },
      '../../features/vendas/locales/en.json': { b: 'B' },
      './qualquer-outra-coisa.json': { c: 'C' },
    })

    expect(recursos).toEqual({ en: { common: { a: 'A' }, vendas: { b: 'B' } } })
  })

  it('should have the same keys in every language for every namespace', () => {
    const namespaces = Object.keys(i18n.store.data['pt-BR'])
    expect(namespaces).toContain('common')

    for (const namespace of namespaces) {
      const referencia = chaves(i18n.getResourceBundle('pt-BR', namespace)).sort()
      for (const idioma of IDIOMAS) {
        expect(chaves(i18n.getResourceBundle(idioma, namespace)).sort(), `${idioma}/${namespace}`).toEqual(referencia)
      }
    }
  })

  it('should change, save and expose the language on the html element', async () => {
    mudarIdioma('es')
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(i18n.language).toBe('es')
    expect(localStorage.getItem(IDIOMA_STORAGE_KEY)).toBe('es')
    expect(document.documentElement.lang).toBe('es')
  })
})

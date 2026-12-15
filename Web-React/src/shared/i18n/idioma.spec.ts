import { afterEach, describe, expect, it, vi } from 'vitest'
import { detectarIdioma, IDIOMA_STORAGE_KEY, isIdioma, lerIdioma, salvarIdioma } from './idioma'

describe('idioma', () => {
  afterEach(() => {
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('should recognize only the supported languages', () => {
    expect(isIdioma('pt-BR')).toBe(true)
    expect(isIdioma('es')).toBe(true)
    expect(isIdioma('fr')).toBe(false)
    expect(isIdioma(null)).toBe(false)
  })

  describe('lerIdioma / salvarIdioma', () => {
    it('should save and read the chosen language', () => {
      salvarIdioma('en')
      expect(localStorage.getItem(IDIOMA_STORAGE_KEY)).toBe('en')
      expect(lerIdioma()).toBe('en')
    })

    it('should ignore an invalid saved value', () => {
      localStorage.setItem(IDIOMA_STORAGE_KEY, 'fr')
      expect(lerIdioma()).toBeNull()
    })
  })

  describe('detectarIdioma', () => {
    it('should use the saved language', () => {
      salvarIdioma('es')
      expect(detectarIdioma()).toBe('es')
    })

    it('should default to Portuguese regardless of the browser language', () => {
      vi.stubGlobal('navigator', { languages: ['en-US'], language: 'en-US' })
      expect(detectarIdioma()).toBe('pt-BR')
    })
  })
})

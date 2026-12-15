import { afterEach, describe, expect, it, vi } from 'vitest'
import { aplicarTema, lerTema, resolverTema, salvarTema, sistemaPrefereEscuro, TEMA_STORAGE_KEY } from './theme'

describe('theme', () => {
  afterEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
    vi.unstubAllGlobals()
  })

  describe('lerTema', () => {
    it('should default to sistema when nothing is saved', () => {
      expect(lerTema()).toBe('sistema')
    })

    it('should return the saved theme', () => {
      localStorage.setItem(TEMA_STORAGE_KEY, 'escuro')
      expect(lerTema()).toBe('escuro')
    })

    it('should ignore an invalid saved value', () => {
      localStorage.setItem(TEMA_STORAGE_KEY, 'roxo')
      expect(lerTema()).toBe('sistema')
    })
  })

  describe('salvarTema', () => {
    it('should save claro and escuro', () => {
      salvarTema('claro')
      expect(localStorage.getItem(TEMA_STORAGE_KEY)).toBe('claro')
    })

    it('should remove the saved value for sistema', () => {
      localStorage.setItem(TEMA_STORAGE_KEY, 'escuro')
      salvarTema('sistema')
      expect(localStorage.getItem(TEMA_STORAGE_KEY)).toBeNull()
    })
  })

  describe('sistemaPrefereEscuro', () => {
    it('should be false when matchMedia is not available', () => {
      vi.stubGlobal('matchMedia', undefined)
      expect(sistemaPrefereEscuro()).toBe(false)
    })

    it('should follow the prefers-color-scheme media query', () => {
      vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }))
      expect(sistemaPrefereEscuro()).toBe(true)
    })
  })

  describe('resolverTema', () => {
    it('should follow the system preference for sistema', () => {
      expect(resolverTema('sistema', true)).toBe('escuro')
      expect(resolverTema('sistema', false)).toBe('claro')
    })

    it('should ignore the system preference for an explicit choice', () => {
      expect(resolverTema('claro', true)).toBe('claro')
      expect(resolverTema('escuro', false)).toBe('escuro')
    })
  })

  describe('aplicarTema', () => {
    it('should toggle the dark class on the html element', () => {
      aplicarTema('escuro')
      expect(document.documentElement).toHaveClass('dark')
      aplicarTema('claro')
      expect(document.documentElement).not.toHaveClass('dark')
    })
  })
})

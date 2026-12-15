import { describe, expect, it } from 'vitest'
import i18n from '../../../shared/i18n'
import { pagamentoSchema } from './schemas'

describe('pagamentoSchema', () => {
  it('should accept a valid descricao', () => {
    expect(pagamentoSchema.safeParse({ descricao: 'Dinheiro' }).success).toBe(true)
  })

  it('should require descricao', () => {
    const result = pagamentoSchema.safeParse({ descricao: '' })
    expect(result.success).toBe(false)
    if (!result.success) expect(i18n.t(result.error.issues[0].message)).toBe('Descrição é obrigatória')
  })
})

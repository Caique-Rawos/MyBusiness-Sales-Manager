import { describe, expect, it } from 'vitest'
import i18n from '../../shared/i18n'
import { alterarSenhaSchema } from './schemas'

describe('alterarSenhaSchema', () => {
  const valid = { senhaAtual: 'antiga', novaSenha: 'nova123', confirmacao: 'nova123' }

  it('should accept a valid change', () => {
    expect(alterarSenhaSchema.safeParse(valid).success).toBe(true)
  })

  it.each([
    [{ senhaAtual: '' }, 'Informe a senha atual'],
    [{ novaSenha: '123', confirmacao: '123' }, 'A senha deve ter ao menos 6 caracteres'],
    [{ confirmacao: 'outra123' }, 'As senhas não coincidem'],
  ])('should reject %o', (dados, mensagem) => {
    const result = alterarSenhaSchema.safeParse({ ...valid, ...dados })
    expect(result.success).toBe(false)
    if (!result.success) expect(i18n.t(result.error.issues[0].message)).toBe(mensagem)
  })
})

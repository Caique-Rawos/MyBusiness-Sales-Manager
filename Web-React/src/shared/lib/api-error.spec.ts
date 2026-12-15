import { afterEach, describe, expect, it } from 'vitest'
import { AxiosError, AxiosHeaders } from 'axios'
import i18n from '../i18n'
import { getApiErrorMessage } from './api-error'

function erroDaApi(data: unknown) {
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    data,
    status: 400,
    statusText: 'Bad Request',
    headers: {},
    config: { headers: new AxiosHeaders() },
  })
}

describe('getApiErrorMessage', () => {
  afterEach(async () => {
    await i18n.changeLanguage('pt-BR')
  })

  it('should translate a known error code', () => {
    const erro = erroDaApi({ code: 'CURRENT_PASSWORD_INCORRECT', message: 'Current password is incorrect' })
    expect(getApiErrorMessage(erro, 'Erro genérico')).toBe('Senha atual incorreta')
  })

  it('should follow the active language', async () => {
    await i18n.changeLanguage('es')
    const erro = erroDaApi({ code: 'OWNER_ONLY', message: 'Only the store owner can perform this action' })
    expect(getApiErrorMessage(erro, 'Erro genérico')).toBe('Solo el dueño de la tienda puede realizar esta acción')
  })

  it('should never show the raw API message when there is no code', () => {
    const erro = erroDaApi({ message: 'Product not found' })
    expect(getApiErrorMessage(erro, 'Erro genérico')).toBe('Erro genérico')
  })

  it('should use the fallback for an unknown code', () => {
    const erro = erroDaApi({ code: 'SOMETHING_NEW', message: 'Something new' })
    expect(getApiErrorMessage(erro, 'Erro genérico')).toBe('Erro genérico')
  })

  it('should use the fallback for errors that are not from the API', () => {
    expect(getApiErrorMessage(new Error('boom'), 'Erro genérico')).toBe('Erro genérico')
  })
})

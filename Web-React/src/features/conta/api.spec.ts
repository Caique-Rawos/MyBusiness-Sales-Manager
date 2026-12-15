import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import http from '../../shared/api/http'
import { contaApi } from './api'

describe('contaApi', () => {
  let mock: MockAdapter

  beforeEach(() => {
    mock = new MockAdapter(http)
  })

  afterEach(() => {
    mock.restore()
  })

  it('alterarSenha should PUT /usuarios/me/senha', async () => {
    mock.onPut('/usuarios/me/senha').reply(204)
    await contaApi.alterarSenha({ senhaAtual: 'antiga', novaSenha: 'nova123' })
    expect(JSON.parse(mock.history.put[0].data)).toEqual({ senhaAtual: 'antiga', novaSenha: 'nova123' })
  })
})

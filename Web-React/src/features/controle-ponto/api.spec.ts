import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import http from '../../shared/api/http'
import { controlePontoApi } from './api'

describe('controlePontoApi', () => {
  let mock: MockAdapter

  beforeEach(() => {
    mock = new MockAdapter(http)
  })

  afterEach(() => {
    mock.restore()
  })

  it('getFuncionarios should GET /cracha-rfid', async () => {
    mock.onGet('/cracha-rfid').reply(200, [{ id: 1, nome: 'Ana' }])
    await expect(controlePontoApi.getFuncionarios()).resolves.toEqual([{ id: 1, nome: 'Ana' }])
  })

  it('getPontos should GET /controle-ponto with the idCracha param', async () => {
    const pontos = [{ timestamp: '2026-01-01T11:00:00.000Z' }]
    mock.onGet('/controle-ponto', { params: { idCracha: 7 } }).reply(200, pontos)
    await expect(controlePontoApi.getPontos(7)).resolves.toEqual(pontos)
  })
})

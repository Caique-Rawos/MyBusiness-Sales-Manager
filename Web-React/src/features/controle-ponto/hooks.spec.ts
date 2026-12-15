import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { createQueryWrapper } from '../../test/query-wrapper'
import { useFuncionarios, usePontos } from './hooks'
import { controlePontoApi } from './api'

vi.mock('./api', () => ({ controlePontoApi: { getFuncionarios: vi.fn(), getPontos: vi.fn() } }))

describe('controle-ponto hooks', () => {
  beforeEach(() => vi.clearAllMocks())

  it('useFuncionarios should fetch the funcionarios', async () => {
    vi.mocked(controlePontoApi.getFuncionarios).mockResolvedValue([{ id: 1, nome: 'Ana' }])
    const { Wrapper } = createQueryWrapper()

    const { result } = renderHook(() => useFuncionarios(), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.data).toEqual([{ id: 1, nome: 'Ana' }]))
  })

  it('usePontos should fetch the pontos of the given cracha', async () => {
    const pontos = [{ timestamp: '2026-01-01T11:00:00.000Z' }]
    vi.mocked(controlePontoApi.getPontos).mockResolvedValue(pontos)
    const { Wrapper } = createQueryWrapper()

    const { result } = renderHook(() => usePontos(7), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.data).toEqual(pontos))
    expect(controlePontoApi.getPontos).toHaveBeenCalledWith(7)
  })

  it('usePontos should not fetch without a cracha', () => {
    const { Wrapper } = createQueryWrapper()

    const { result } = renderHook(() => usePontos(undefined), { wrapper: Wrapper })

    expect(result.current.fetchStatus).toBe('idle')
    expect(controlePontoApi.getPontos).not.toHaveBeenCalled()
  })
})

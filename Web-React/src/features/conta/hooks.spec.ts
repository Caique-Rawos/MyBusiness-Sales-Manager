import { describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { createQueryWrapper } from '../../test/query-wrapper'
import { useAlterarSenha } from './hooks'
import { contaApi } from './api'

vi.mock('./api', () => ({ contaApi: { alterarSenha: vi.fn() } }))

describe('conta hooks', () => {
  it('useAlterarSenha should call the api', async () => {
    vi.mocked(contaApi.alterarSenha).mockResolvedValue(undefined)
    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useAlterarSenha(), { wrapper: Wrapper })

    result.current.mutate({ senhaAtual: 'antiga', novaSenha: 'nova123' })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(contaApi.alterarSenha).toHaveBeenCalledWith({ senhaAtual: 'antiga', novaSenha: 'nova123' })
  })
})

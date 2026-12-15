import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import toast from 'react-hot-toast'
import { QueryClientProvider } from '@tanstack/react-query'
import { createQueryWrapper } from '../../test/query-wrapper'
import { LojaPage } from './index'
import { lojaApi } from './api'
import type { Loja } from './types'
import { useAuth } from '../../shared/context/AuthContext'

vi.mock('./api', () => ({ lojaApi: { getAll: vi.fn(), create: vi.fn(), update: vi.fn(), getChaveApi: vi.fn(), gerarChaveApi: vi.fn(), alterarMoeda: vi.fn() } }))
vi.mock('../../shared/context/AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

function mockUser(isOwner: boolean) {
  vi.mocked(useAuth).mockReturnValue({ user: { isOwner } } as unknown as ReturnType<typeof useAuth>)
}

function renderPage() {
  const { queryClient } = createQueryWrapper()
  return render(
    <QueryClientProvider client={queryClient}>
      <LojaPage />
    </QueryClientProvider>,
  )
}

describe('LojaPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUser(false)
  })

  it('should show the API key section to the owner', async () => {
    mockUser(true)
    vi.mocked(lojaApi.getAll).mockResolvedValue([])
    vi.mocked(lojaApi.getChaveApi).mockResolvedValue(null)
    renderPage()
    expect(await screen.findByRole('button', { name: 'Gerar chave' })).toBeInTheDocument()
  })

  it('should hide the API key section from other users', async () => {
    vi.mocked(lojaApi.getAll).mockResolvedValue([])
    renderPage()
    expect(await screen.findByLabelText('Nome Fantasia')).toBeInTheDocument()
    expect(screen.queryByText('Integração externa')).not.toBeInTheDocument()
    expect(lojaApi.getChaveApi).not.toHaveBeenCalled()
  })

  it('should create the loja when none exists yet', async () => {
    vi.mocked(lojaApi.getAll).mockResolvedValue([])
    vi.mocked(lojaApi.create).mockResolvedValue({ id: 1 } as Loja)
    renderPage()

    fireEvent.change(await screen.findByLabelText('Nome Fantasia'), { target: { value: 'Minha Loja' } })
    fireEvent.change(screen.getByLabelText('CPF/CNPJ'), { target: { value: '12345678900' } })
    fireEvent.change(screen.getByLabelText('Endereço'), { target: { value: 'Rua A, 1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))

    await waitFor(() => expect(lojaApi.create).toHaveBeenCalled())
    expect(toast.success).toHaveBeenCalledWith('Dados da loja salvos!')
  })

  it('should update the existing loja and show an error toast on failure', async () => {
    const loja: Loja = { id: 1, nomeFantasia: 'Minha Loja', cpfCnpj: '12345678900', endereco: 'Rua A, 1' }
    vi.mocked(lojaApi.getAll).mockResolvedValue([loja])
    vi.mocked(lojaApi.update).mockRejectedValue(new Error('falhou'))
    renderPage()

    await waitFor(() => expect(screen.getByLabelText('Nome Fantasia')).toHaveValue('Minha Loja'))
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }))

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Erro ao salvar.'))
    expect(lojaApi.update).toHaveBeenCalledWith(1, expect.objectContaining({ nomeFantasia: 'Minha Loja' }))
  })
})

const existente = { prefixo: 'mbk_antiga00', criadoEm: '2026-12-01T12:00:00.000Z' }
const gerada = { chave: 'mbk_nova0000segredo', prefixo: 'mbk_nova0000', criadoEm: '2026-12-10T12:00:00.000Z' }

describe('LojaPage - chave de API', () => {
  const writeText = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    mockUser(true)
    vi.mocked(lojaApi.getAll).mockResolvedValue([])
    vi.mocked(lojaApi.gerarChaveApi).mockResolvedValue(gerada)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  })

  it('should generate the first key without asking for confirmation', async () => {
    vi.mocked(lojaApi.getChaveApi).mockResolvedValue(null)
    renderPage()

    await screen.findByText('Nenhuma chave gerada.')
    fireEvent.click(screen.getByRole('button', { name: 'Gerar chave' }))

    expect(await screen.findByLabelText('Nova chave')).toHaveValue(gerada.chave)
    expect(screen.queryByText('Gerar nova chave?')).not.toBeInTheDocument()
    expect(await screen.findByText('mbk_nova0000…')).toBeInTheDocument()
  })

  it('should warn that the current key is revoked before replacing it', async () => {
    vi.mocked(lojaApi.getChaveApi).mockResolvedValue(existente)
    renderPage()

    fireEvent.click(await screen.findByRole('button', { name: 'Gerar nova chave' }))
    expect(screen.getByText(/será revogada automaticamente/)).toBeInTheDocument()
    expect(lojaApi.gerarChaveApi).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Revogar e gerar' }))
    expect(await screen.findByLabelText('Nova chave')).toHaveValue(gerada.chave)
    await waitFor(() => expect(screen.queryByText('Gerar nova chave?')).not.toBeInTheDocument())
    expect(lojaApi.gerarChaveApi).toHaveBeenCalledTimes(1)
  })

  it('should keep the current key when the confirmation is cancelled', async () => {
    vi.mocked(lojaApi.getChaveApi).mockResolvedValue(existente)
    renderPage()

    fireEvent.click(await screen.findByRole('button', { name: 'Gerar nova chave' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByText('Gerar nova chave?')).not.toBeInTheDocument()
    expect(lojaApi.gerarChaveApi).not.toHaveBeenCalled()
  })

  it('should show an error toast when generating fails', async () => {
    vi.mocked(lojaApi.getChaveApi).mockResolvedValue(null)
    vi.mocked(lojaApi.gerarChaveApi).mockRejectedValue(new Error('falhou'))
    renderPage()

    await screen.findByText('Nenhuma chave gerada.')
    fireEvent.click(screen.getByRole('button', { name: 'Gerar chave' }))

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Erro ao gerar a chave.'))
    expect(screen.queryByLabelText('Nova chave')).not.toBeInTheDocument()
  })

  it('should block generating while the current key is unknown', async () => {
    vi.mocked(lojaApi.getChaveApi).mockRejectedValue(new Error('falhou'))
    renderPage()

    expect(await screen.findByText('Não foi possível consultar a chave atual.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Gerar chave' })).toBeDisabled()
  })

  it('should copy the key and report when the clipboard is unavailable', async () => {
    vi.mocked(lojaApi.getChaveApi).mockResolvedValue(null)
    renderPage()
    await screen.findByText('Nenhuma chave gerada.')
    fireEvent.click(screen.getByRole('button', { name: 'Gerar chave' }))

    fireEvent.click(await screen.findByRole('button', { name: 'Copiar' }))
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Chave copiada!'))
    expect(writeText).toHaveBeenCalledWith(gerada.chave)

    writeText.mockRejectedValueOnce(new Error('negado'))
    fireEvent.click(screen.getByRole('button', { name: 'Copiar' }))
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
  })

  it('should let the owner change the store currency and update the session', async () => {
    const atualizarMoeda = vi.fn()
    vi.mocked(useAuth).mockReturnValue({
      user: { isOwner: true },
      tenant: { id: 1, schema: 'tenant_1', moeda: 'BRL' },
      atualizarMoeda,
    } as unknown as ReturnType<typeof useAuth>)
    vi.mocked(lojaApi.getAll).mockResolvedValue([])
    vi.mocked(lojaApi.getChaveApi).mockResolvedValue(null)
    vi.mocked(lojaApi.alterarMoeda).mockResolvedValue({ moeda: 'USD' })
    renderPage()

    fireEvent.change(await screen.findByLabelText('Moeda da loja'), { target: { value: 'USD' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar moeda' }))

    await waitFor(() => expect(atualizarMoeda).toHaveBeenCalledWith('USD'))
    expect(lojaApi.alterarMoeda).toHaveBeenCalledWith('USD')
    expect(toast.success).toHaveBeenCalledWith('Moeda atualizada!')
  })

  it('should hide the currency setting from other users', async () => {
    mockUser(false)
    vi.mocked(lojaApi.getAll).mockResolvedValue([])
    renderPage()
    await screen.findByLabelText('Nome Fantasia')
    expect(screen.queryByLabelText('Moeda da loja')).not.toBeInTheDocument()
  })
})

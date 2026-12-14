import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { createQueryWrapper } from '../../test/query-wrapper'
import { ControlePontoPage } from './index'
import { controlePontoApi } from './api'

vi.mock('./api', () => ({ controlePontoApi: { getFuncionarios: vi.fn(), getPontos: vi.fn() } }))

function renderPage() {
  const { Wrapper } = createQueryWrapper()
  return render(<ControlePontoPage />, { wrapper: Wrapper })
}

async function selecionarAna() {
  await screen.findByRole('option', { name: 'Ana' })
  fireEvent.change(screen.getByLabelText('Funcionário'), { target: { value: '7' } })
}

describe('ControlePontoPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(controlePontoApi.getFuncionarios).mockResolvedValue([{ id: 7, nome: 'Ana' }])
    vi.mocked(controlePontoApi.getPontos).mockResolvedValue([])
  })

  it('should disable the select while the funcionarios are loading', () => {
    vi.mocked(controlePontoApi.getFuncionarios).mockReturnValue(new Promise(() => {}))
    renderPage()

    expect(screen.getByRole('option', { name: 'Carregando funcionários...' })).toBeInTheDocument()
    expect(screen.getByLabelText('Funcionário')).toBeDisabled()
  })

  it('should show the week of the selected funcionario and hide it when cleared', async () => {
    vi.mocked(controlePontoApi.getPontos).mockResolvedValue([{ timestamp: new Date().toISOString() }])
    renderPage()

    expect(screen.getByText('Selecione um funcionário para consultar.')).toBeInTheDocument()
    expect(controlePontoApi.getPontos).not.toHaveBeenCalled()

    await selecionarAna()

    expect(await screen.findByText('Entrada')).toBeInTheDocument()
    expect(screen.getAllByRole('region')).toHaveLength(7)
    expect(screen.getByText('Semana de')).toBeInTheDocument()
    expect(controlePontoApi.getPontos).toHaveBeenCalledWith(7)

    fireEvent.change(screen.getByLabelText('Funcionário'), { target: { value: '' } })
    expect(screen.queryAllByRole('region')).toHaveLength(0)
  })

  it('should show a spinner while the pontos are loading', async () => {
    vi.mocked(controlePontoApi.getPontos).mockReturnValue(new Promise(() => {}))
    renderPage()
    await selecionarAna()

    expect(screen.getByRole('status', { name: 'Carregando' })).toBeInTheDocument()
  })

  it('should tell when there are no funcionarios', async () => {
    vi.mocked(controlePontoApi.getFuncionarios).mockResolvedValue([])
    renderPage()

    expect(await screen.findByText('Cadastre um funcionário para consultar.')).toBeInTheDocument()
    expect(screen.getByLabelText('Funcionário')).toBeDisabled()
  })

  it('should show an error when the funcionarios fail to load', async () => {
    vi.mocked(controlePontoApi.getFuncionarios).mockRejectedValue(new Error('falha'))
    renderPage()

    expect(await screen.findByText('Não foi possível carregar os funcionários.')).toBeInTheDocument()
  })

  it('should show an error when the pontos fail to load', async () => {
    vi.mocked(controlePontoApi.getPontos).mockRejectedValue(new Error('falha'))
    renderPage()
    await selecionarAna()

    expect(await screen.findByText('Não foi possível carregar os registros de ponto.')).toBeInTheDocument()
  })
})

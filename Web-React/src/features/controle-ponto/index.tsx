import { useState } from 'react'
import { useFuncionarios, usePontos } from './hooks'
import { montarSemana } from './semana'
import { PontoCalendario } from './PontoCalendario'
import { Card } from '../../shared/components/ui/Card'
import Select from '../../shared/components/ui/Select'

export function ControlePontoPage() {
  const [idCracha, setIdCracha] = useState<number>()

  const funcionarios = useFuncionarios()
  const pontos = usePontos(idCracha)

  const listaFuncionarios = funcionarios.data ?? []
  const semFuncionarios = funcionarios.isSuccess && listaFuncionarios.length === 0
  const dias = pontos.data && montarSemana(pontos.data)

  function getPlaceholder() {
    if (funcionarios.isLoading) return 'Carregando funcionários...'
    if (semFuncionarios) return 'Nenhum funcionário cadastrado'
    return 'Selecione um funcionário'
  }

  function renderConteudo() {
    if (funcionarios.isError) {
      return <p className="text-sm text-red-600">Não foi possível carregar os funcionários.</p>
    }
    if (semFuncionarios) {
      return <p className="text-sm text-gray-500">Cadastre um funcionário para consultar.</p>
    }
    if (idCracha === undefined) {
      return <p className="text-sm text-gray-500">Selecione um funcionário para consultar.</p>
    }
    if (pontos.isError) {
      return <p className="text-sm text-red-600">Não foi possível carregar os registros de ponto.</p>
    }
    if (!dias) {
      return (
        <div className="flex justify-center py-8">
          <div
            role="status"
            aria-label="Carregando"
            className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"
          />
        </div>
      )
    }
    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-700">
          <strong>Semana de</strong> {dias[0].data.toLocaleDateString('pt-BR')} a{' '}
          {dias[dias.length - 1].data.toLocaleDateString('pt-BR')}
        </p>
        <PontoCalendario dias={dias} />
        <p className="text-sm text-gray-500">Exibindo as marcações registradas nos últimos 7 dias.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Controle de Ponto</h1>

      <Card title="Filtros">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label="Funcionário"
            placeholder={getPlaceholder()}
            options={listaFuncionarios.map(f => ({ value: f.id, label: f.nome }))}
            value={idCracha ?? ''}
            onChange={e => setIdCracha(e.target.value ? Number(e.target.value) : undefined)}
            disabled={listaFuncionarios.length === 0}
          />
        </div>
      </Card>

      <Card title="Marcações">{renderConteudo()}</Card>
    </div>
  )
}

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useFuncionarios, usePontos } from './hooks'
import { montarSemana } from './semana'
import { PontoCalendario } from './PontoCalendario'
import { Card } from '../../shared/components/ui/Card'
import Select from '../../shared/components/ui/Select'

export function ControlePontoPage() {
  const { t, i18n } = useTranslation('controle-ponto')
  const [idCracha, setIdCracha] = useState<number>()

  const funcionarios = useFuncionarios()
  const pontos = usePontos(idCracha)

  const listaFuncionarios = funcionarios.data ?? []
  const semFuncionarios = funcionarios.isSuccess && listaFuncionarios.length === 0
  const dias = pontos.data && montarSemana(pontos.data)

  function getPlaceholder() {
    if (funcionarios.isLoading) return t('loadingEmployees')
    if (semFuncionarios) return t('noEmployees')
    return t('selectEmployee')
  }

  function renderConteudo() {
    if (funcionarios.isError) {
      return <p className="text-sm text-red-600">{t('loadEmployeesError')}</p>
    }
    if (semFuncionarios) {
      return <p className="text-sm text-fg-muted">{t('registerEmployee')}</p>
    }
    if (idCracha === undefined) {
      return <p className="text-sm text-fg-muted">{t('selectEmployeeToView')}</p>
    }
    if (pontos.isError) {
      return <p className="text-sm text-red-600">{t('loadPunchesError')}</p>
    }
    if (!dias) {
      return (
        <div className="flex justify-center py-8">
          <div
            role="status"
            aria-label={t('loading')}
            className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"
          />
        </div>
      )
    }
    return (
      <div className="space-y-4">
        <p className="text-sm text-fg-soft">
          <strong>{t('weekOf')}</strong>{' '}
          {t('weekRange', {
            start: dias[0].data.toLocaleDateString(i18n.language),
            end: dias[dias.length - 1].data.toLocaleDateString(i18n.language),
          })}
        </p>
        <PontoCalendario dias={dias} />
        <p className="text-sm text-fg-muted">{t('lastDaysNotice')}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t('title')}</h1>

      <Card title={t('filters')}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label={t('employee')}
            placeholder={getPlaceholder()}
            options={listaFuncionarios.map(f => ({ value: f.id, label: f.nome }))}
            value={idCracha ?? ''}
            onChange={e => setIdCracha(e.target.value ? Number(e.target.value) : undefined)}
            disabled={listaFuncionarios.length === 0}
          />
        </div>
      </Card>

      <Card title={t('punches')}>{renderConteudo()}</Card>
    </div>
  )
}

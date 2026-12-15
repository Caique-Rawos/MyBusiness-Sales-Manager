import { useState } from 'react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../shared/context/AuthContext'
import { ConfirmModal } from '../../shared/components/ui/ConfirmModal'
import { useAlterarMoeda, useChaveApi, useGerarChaveApi, useLoja, useSaveLoja } from './hooks'
import { ChaveApiCard } from './ChaveApiCard'
import { MoedaCard } from './MoedaCard'
import { getApiErrorMessage } from '../../shared/lib/api-error'
import { MOEDA_PADRAO, type Moeda } from '../../shared/lib/moeda'
import { LojaForm } from './LojaForm'
import type { LojaFormData } from './schemas'

export function LojaPage() {
  const { t } = useTranslation('loja')
  const { user, tenant, atualizarMoeda } = useAuth()
  const isOwner = user?.isOwner ?? false
  const [confirmandoChave, setConfirmandoChave] = useState(false)

  const { data: lojas = [] } = useLoja()
  const { data: chaveApi, isError: isChaveApiError } = useChaveApi(isOwner)
  const saveMutation = useSaveLoja()
  const gerarChaveMutation = useGerarChaveApi()
  const alterarMoedaMutation = useAlterarMoeda()
  const moeda = tenant?.moeda ?? MOEDA_PADRAO

  const loja = lojas[0]
  const chaveGerada = gerarChaveMutation.data?.chave

  function handleSalvarMoeda(novaMoeda: Moeda) {
    alterarMoedaMutation.mutate(novaMoeda, {
      onSuccess: resposta => {
        atualizarMoeda(resposta.moeda)
        toast.success(t('currency.saved'))
      },
      onError: error => toast.error(getApiErrorMessage(error, t('currency.error'))),
    })
  }

  function handleSubmit(data: LojaFormData) {
    saveMutation.mutate(
      { loja, data },
      {
        onSuccess: () => toast.success(t('toast.saved')),
        onError: () => toast.error(t('toast.saveError')),
      },
    )
  }

  function handleGerarChave() {
    gerarChaveMutation.mutate(undefined, {
      onSuccess: () => toast.success(t('toast.keyGenerated')),
      onError: () => toast.error(t('toast.keyGenerateError')),
      onSettled: () => setConfirmandoChave(false),
    })
  }

  async function handleCopiarChave() {
    try {
      await navigator.clipboard.writeText(chaveGerada ?? '')
      toast.success(t('toast.keyCopied'))
    } catch {
      toast.error(t('toast.keyCopyError'))
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t('title')}</h1>
      <LojaForm loja={loja} onSubmit={handleSubmit} isPending={saveMutation.isPending} />
      {isOwner && (
        <MoedaCard key={moeda} moeda={moeda} isPending={alterarMoedaMutation.isPending} onSalvar={handleSalvarMoeda} />
      )}
      {isOwner && (
        <ChaveApiCard
          chaveApi={chaveApi}
          chaveGerada={chaveGerada}
          isError={isChaveApiError}
          isPending={gerarChaveMutation.isPending}
          onGerar={() => (chaveApi ? setConfirmandoChave(true) : handleGerarChave())}
          onCopiar={handleCopiarChave}
        />
      )}

      <ConfirmModal
        open={confirmandoChave}
        title={t('regenerate.title')}
        description={t('regenerate.description')}
        confirmLabel={t('regenerate.confirm')}
        pendingLabel={t('regenerate.pending')}
        isPending={gerarChaveMutation.isPending}
        onConfirm={handleGerarChave}
        onCancel={() => setConfirmandoChave(false)}
      />
    </div>
  )
}

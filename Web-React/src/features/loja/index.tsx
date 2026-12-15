import { useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../../shared/context/AuthContext'
import { ConfirmModal } from '../../shared/components/ui/ConfirmModal'
import { useChaveApi, useGerarChaveApi, useLoja, useSaveLoja } from './hooks'
import { ChaveApiCard } from './ChaveApiCard'
import { LojaForm } from './LojaForm'
import type { LojaFormData } from './schemas'

export function LojaPage() {
  const { user } = useAuth()
  const isOwner = user?.isOwner ?? false
  const [confirmandoChave, setConfirmandoChave] = useState(false)

  const { data: lojas = [] } = useLoja()
  const { data: chaveApi, isError: isChaveApiError } = useChaveApi(isOwner)
  const saveMutation = useSaveLoja()
  const gerarChaveMutation = useGerarChaveApi()

  const loja = lojas[0]
  const chaveGerada = gerarChaveMutation.data?.chave

  function handleSubmit(data: LojaFormData) {
    saveMutation.mutate(
      { loja, data },
      {
        onSuccess: () => toast.success('Dados da loja salvos!'),
        onError: () => toast.error('Erro ao salvar.'),
      },
    )
  }

  function handleGerarChave() {
    gerarChaveMutation.mutate(undefined, {
      onSuccess: () => toast.success('Chave gerada!'),
      onError: () => toast.error('Erro ao gerar a chave.'),
      onSettled: () => setConfirmandoChave(false),
    })
  }

  async function handleCopiarChave() {
    try {
      await navigator.clipboard.writeText(chaveGerada ?? '')
      toast.success('Chave copiada!')
    } catch {
      toast.error('Não foi possível copiar. Selecione a chave e copie manualmente.')
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Minha Loja</h1>
      <LojaForm loja={loja} onSubmit={handleSubmit} isPending={saveMutation.isPending} />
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
        title="Gerar nova chave?"
        description="A chave atual será revogada automaticamente e uma nova será criada. Os dispositivos que usam a chave atual vão parar de funcionar até receberem a nova."
        confirmLabel="Revogar e gerar"
        pendingLabel="Gerando..."
        isPending={gerarChaveMutation.isPending}
        onConfirm={handleGerarChave}
        onCancel={() => setConfirmandoChave(false)}
      />
    </div>
  )
}

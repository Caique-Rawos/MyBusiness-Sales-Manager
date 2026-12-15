import { useState } from 'react'
import toast from 'react-hot-toast'
import { isAxiosError } from 'axios'
import { useAuth } from '../../shared/context/AuthContext'
import { Tabs } from '../../shared/components/ui/Tabs'
import { Modal } from '../../shared/components/ui/Modal'
import { ConfirmModal } from '../../shared/components/ui/ConfirmModal'
import { OwnerCrown } from '../../shared/components/ui/OwnerCrown'
import {
  useUsuarios,
  useCreateUsuario,
  useUpdateUsuarioPapeis,
  useRedefinirSenha,
  useDeleteUsuario,
} from './usuario/hooks'
import { RedefinirSenhaForm } from './usuario/RedefinirSenhaForm'
import { UsuarioForm } from './usuario/UsuarioForm'
import { UsuarioTable } from './usuario/UsuarioTable'
import { usePapeis, usePermissoes, useCreatePapel, useUpdatePapel, useDeletePapel } from './papel/hooks'
import { PapelForm } from './papel/PapelForm'
import { PapelTable } from './papel/PapelTable'
import type { Papel } from './papel/types'
import type { Usuario } from './usuario/types'
import type { RedefinirSenhaFormData, UsuarioFormData } from './usuario/schemas'
import type { PapelFormData } from './papel/schemas'

function extractErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message
  }
  return fallback
}

const TABS = [
  { value: 'usuarios', label: 'Usuários' },
  { value: 'papeis', label: 'Papéis', icon: <OwnerCrown /> },
]

export function UsuariosPage() {
  const { user, hasPermission } = useAuth()
  const isOwner = user?.isOwner ?? false
  const [activeTab, setActiveTab] = useState('usuarios')
  const [editingPapel, setEditingPapel] = useState<Papel | null>(null)
  const [deletingUsuario, setDeletingUsuario] = useState<Usuario | null>(null)
  const [redefinindoSenha, setRedefinindoSenha] = useState<Usuario | null>(null)
  const [deletingPapel, setDeletingPapel] = useState<Papel | null>(null)

  const { data: usuarios = [], isLoading: isLoadingUsuarios } = useUsuarios()
  const { data: papeis = [], isLoading: isLoadingPapeis } = usePapeis()
  const { data: permissoes = [] } = usePermissoes(isOwner)

  const createUsuarioMutation = useCreateUsuario()
  const updatePapeisMutation = useUpdateUsuarioPapeis()
  const redefinirSenhaMutation = useRedefinirSenha()
  const deleteUsuarioMutation = useDeleteUsuario()
  const createPapelMutation = useCreatePapel()
  const updatePapelMutation = useUpdatePapel()
  const deletePapelMutation = useDeletePapel()

  function handleCreateUsuario(data: UsuarioFormData) {
    createUsuarioMutation.mutate(data, {
      onSuccess: () => toast.success('Usuário cadastrado com sucesso!'),
      onError: () => toast.error('Erro ao cadastrar usuário.'),
    })
  }

  function handleUpdatePapeis(usuarioId: number, papelIds: number[]) {
    updatePapeisMutation.mutate(
      { id: usuarioId, papelIds },
      {
        onSuccess: () => toast.success('Papéis atualizados!'),
        onError: error => toast.error(extractErrorMessage(error, 'Erro ao atualizar papéis.')),
      },
    )
  }

  function handleRedefinirSenha({ novaSenha }: RedefinirSenhaFormData) {
    if (!redefinindoSenha) return
    redefinirSenhaMutation.mutate(
      { id: redefinindoSenha.id, novaSenha },
      {
        onSuccess: () => {
          toast.success('Senha redefinida!')
          setRedefinindoSenha(null)
        },
        onError: error => toast.error(extractErrorMessage(error, 'Erro ao redefinir a senha.')),
      },
    )
  }

  function handleConfirmDelete() {
    if (!deletingUsuario) return
    deleteUsuarioMutation.mutate(deletingUsuario.id, {
      onSuccess: () => {
        toast.success('Usuário excluído!')
        setDeletingUsuario(null)
      },
      onError: () => {
        toast.error('Erro ao excluir usuário.')
        setDeletingUsuario(null)
      },
    })
  }

  function handleConfirmDeletePapel() {
    if (!deletingPapel) return
    deletePapelMutation.mutate(deletingPapel.id, {
      onSuccess: () => {
        toast.success('Papel excluído!')
        setDeletingPapel(null)
      },
      onError: error => {
        toast.error(extractErrorMessage(error, 'Erro ao excluir papel.'))
        setDeletingPapel(null)
      },
    })
  }

  function handleSubmitPapel(data: PapelFormData) {
    if (editingPapel) {
      updatePapelMutation.mutate(
        { id: editingPapel.id, data },
        {
          onSuccess: () => { toast.success('Papel atualizado!'); setEditingPapel(null) },
          onError: error => toast.error(extractErrorMessage(error, 'Erro ao atualizar papel.')),
        },
      )
    } else {
      createPapelMutation.mutate(data, {
        onSuccess: () => toast.success('Papel criado!'),
        onError: () => toast.error('Erro ao criar papel.'),
      })
    }
  }

  const canListUsuarios = hasPermission('usuario:listar')
  const canCreateUsuario = hasPermission('usuario:criar')
  const podeAtribuirPapeis = hasPermission('usuario:editar') && hasPermission('papel:listar')

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{isOwner ? 'Usuários e Papéis' : 'Usuários'}</h1>

      {isOwner && <Tabs tabs={TABS} value={activeTab} onChange={setActiveTab} />}

      {activeTab === 'usuarios' && (
        <div className="space-y-6">
          {canCreateUsuario && (
            <UsuarioForm
              papeis={papeis}
              podeAtribuirPapeis={podeAtribuirPapeis}
              onSubmit={handleCreateUsuario}
              isPending={createUsuarioMutation.isPending}
            />
          )}

          {canListUsuarios && (
            <UsuarioTable
              usuarios={usuarios}
              papeis={papeis}
              isLoading={isLoadingUsuarios}
              isSaving={updatePapeisMutation.isPending}
              podeEditarPapeis={usuario => podeAtribuirPapeis && usuario.id !== user?.id}
              podeRedefinirSenha={isOwner}
              onUpdatePapeis={handleUpdatePapeis}
              onRedefinirSenha={setRedefinindoSenha}
              onDelete={setDeletingUsuario}
            />
          )}
        </div>
      )}

      {isOwner && activeTab === 'papeis' && (
        <div className="space-y-6">
          <PapelForm
            editing={editingPapel}
            permissoes={permissoes}
            onSubmit={handleSubmitPapel}
            onNew={() => setEditingPapel(null)}
            isPending={createPapelMutation.isPending || updatePapelMutation.isPending}
          />

          <PapelTable
            papeis={papeis}
            isLoading={isLoadingPapeis}
            onEdit={setEditingPapel}
            onDelete={setDeletingPapel}
          />
        </div>
      )}

      <Modal
        open={!!redefinindoSenha}
        onClose={() => setRedefinindoSenha(null)}
        title={`Redefinir senha de ${redefinindoSenha?.nome}`}
      >
        <RedefinirSenhaForm
          onSubmit={handleRedefinirSenha}
          onCancel={() => setRedefinindoSenha(null)}
          isPending={redefinirSenhaMutation.isPending}
        />
      </Modal>

      <ConfirmModal
        open={!!deletingUsuario}
        title={`Excluir "${deletingUsuario?.nome}"?`}
        description="Esta ação não pode ser desfeita. O usuário perderá o acesso imediatamente."
        isPending={deleteUsuarioMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingUsuario(null)}
      />

      <ConfirmModal
        open={!!deletingPapel}
        title={`Excluir "${deletingPapel?.nome}"?`}
        description="Esta ação não pode ser desfeita. Não é possível excluir um papel atribuído a usuários."
        isPending={deletePapelMutation.isPending}
        onConfirm={handleConfirmDeletePapel}
        onCancel={() => setDeletingPapel(null)}
      />
    </div>
  )
}

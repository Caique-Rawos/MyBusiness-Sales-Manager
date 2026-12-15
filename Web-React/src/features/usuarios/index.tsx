import { useState } from 'react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { getApiErrorMessage } from '../../shared/lib/api-error'
import { traduzirTextoSistema } from '../../shared/lib/system-text'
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

export function UsuariosPage() {
  const { user, hasPermission } = useAuth()
  const { t } = useTranslation('usuarios')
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
      onSuccess: () => toast.success(t('usuario.created')),
      onError: () => toast.error(t('usuario.createError')),
    })
  }

  function handleUpdatePapeis(usuarioId: number, papelIds: number[]) {
    updatePapeisMutation.mutate(
      { id: usuarioId, papelIds },
      {
        onSuccess: () => toast.success(t('usuario.rolesUpdated')),
        onError: error => toast.error(getApiErrorMessage(error, t('usuario.rolesUpdateError'))),
      },
    )
  }

  function handleRedefinirSenha({ novaSenha }: RedefinirSenhaFormData) {
    if (!redefinindoSenha) return
    redefinirSenhaMutation.mutate(
      { id: redefinindoSenha.id, novaSenha },
      {
        onSuccess: () => {
          toast.success(t('usuario.passwordReset'))
          setRedefinindoSenha(null)
        },
        onError: error => toast.error(getApiErrorMessage(error, t('usuario.passwordResetError'))),
      },
    )
  }

  function handleConfirmDelete() {
    if (!deletingUsuario) return
    deleteUsuarioMutation.mutate(deletingUsuario.id, {
      onSuccess: () => {
        toast.success(t('usuario.deleted'))
        setDeletingUsuario(null)
      },
      onError: () => {
        toast.error(t('usuario.deleteError'))
        setDeletingUsuario(null)
      },
    })
  }

  function handleConfirmDeletePapel() {
    if (!deletingPapel) return
    deletePapelMutation.mutate(deletingPapel.id, {
      onSuccess: () => {
        toast.success(t('papel.deleted'))
        setDeletingPapel(null)
      },
      onError: error => {
        toast.error(getApiErrorMessage(error, t('papel.deleteError')))
        setDeletingPapel(null)
      },
    })
  }

  function handleSubmitPapel(data: PapelFormData) {
    if (editingPapel) {
      updatePapelMutation.mutate(
        { id: editingPapel.id, data },
        {
          onSuccess: () => { toast.success(t('papel.updated')); setEditingPapel(null) },
          onError: error => toast.error(getApiErrorMessage(error, t('papel.updateError'))),
        },
      )
    } else {
      createPapelMutation.mutate(data, {
        onSuccess: () => toast.success(t('papel.created')),
        onError: () => toast.error(t('papel.createError')),
      })
    }
  }

  const tabs = [
    { value: 'usuarios', label: t('tabs.users') },
    { value: 'papeis', label: t('tabs.roles'), icon: <OwnerCrown /> },
  ]

  const canListUsuarios = hasPermission('usuario:listar')
  const canCreateUsuario = hasPermission('usuario:criar')
  const podeAtribuirPapeis = hasPermission('usuario:editar') && hasPermission('papel:listar')

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{isOwner ? t('title') : t('titleUsersOnly')}</h1>

      {isOwner && <Tabs tabs={tabs} value={activeTab} onChange={setActiveTab} />}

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
        title={t('usuario.resetPasswordOf', { name: traduzirTextoSistema(redefinindoSenha?.nome) })}
      >
        <RedefinirSenhaForm
          onSubmit={handleRedefinirSenha}
          onCancel={() => setRedefinindoSenha(null)}
          isPending={redefinirSenhaMutation.isPending}
        />
      </Modal>

      <ConfirmModal
        open={!!deletingUsuario}
        title={t('usuario.deleteTitle', { name: traduzirTextoSistema(deletingUsuario?.nome) })}
        description={t('usuario.deleteDescription')}
        isPending={deleteUsuarioMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingUsuario(null)}
      />

      <ConfirmModal
        open={!!deletingPapel}
        title={t('papel.deleteTitle', { name: traduzirTextoSistema(deletingPapel?.nome) })}
        description={t('papel.deleteDescription')}
        isPending={deletePapelMutation.isPending}
        onConfirm={handleConfirmDeletePapel}
        onCancel={() => setDeletingPapel(null)}
      />
    </div>
  )
}

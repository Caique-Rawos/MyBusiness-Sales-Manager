import { useState } from 'react'
import { Pencil, KeyRound, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Usuario } from './types'
import type { PapelResumo } from '../papel/types'
import { Card } from '../../../shared/components/ui/Card'
import { traduzirTextoSistema } from '../../../shared/lib/system-text'
import Button from '../../../shared/components/ui/Button'
import { Badge } from '../../../shared/components/ui/Badge'
import { Modal } from '../../../shared/components/ui/Modal'
import { OwnerCrown } from '../../../shared/components/ui/OwnerCrown'
import { Table, Thead, Tbody, Th, Td, EmptyRow } from '../../../shared/components/ui/Table'

interface UsuarioTableProps {
  usuarios: Usuario[]
  papeis: PapelResumo[]
  isLoading: boolean
  isSaving: boolean
  podeEditarPapeis: (usuario: Usuario) => boolean
  podeRedefinirSenha: boolean
  onUpdatePapeis: (usuarioId: number, papelIds: number[]) => void
  onRedefinirSenha: (usuario: Usuario) => void
  onDelete: (usuario: Usuario) => void
}

export function UsuarioTable({
  usuarios,
  papeis,
  isLoading,
  isSaving,
  podeEditarPapeis,
  podeRedefinirSenha,
  onUpdatePapeis,
  onRedefinirSenha,
  onDelete,
}: UsuarioTableProps) {
  const { t } = useTranslation('usuarios')
  const [editing, setEditing] = useState<Usuario | null>(null)
  const [selectedPapelIds, setSelectedPapelIds] = useState<number[]>([])

  function openEdit(usuario: Usuario) {
    setEditing(usuario)
    setSelectedPapelIds(usuario.papeis.map(p => p.id))
  }

  function handleSave() {
    if (!editing) return
    onUpdatePapeis(editing.id, selectedPapelIds)
    setEditing(null)
  }

  return (
    <Card title={t('usuario.tableTitle')}>
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <Table>
          <Thead>
            <tr>
              <Th>{t('usuario.tableName')}</Th>
              <Th>{t('usuario.tableEmail')}</Th>
              <Th>{t('usuario.tableRoles')}</Th>
              <Th className="whitespace-nowrap">{t('usuario.tableActions')}</Th>
            </tr>
          </Thead>
          <Tbody>
            {usuarios.length === 0 ? (
              <EmptyRow cols={4} />
            ) : (
              usuarios.map(usuario => (
                <tr key={usuario.id} className="hover:bg-surface-subtle">
                  <Td className="font-medium text-fg">
                    <div className="flex items-center gap-1.5">
                      {traduzirTextoSistema(usuario.nome)}
                      {usuario.isOwner && <OwnerCrown title={t('usuario.owner')} />}
                    </div>
                  </Td>
                  <Td>{usuario.email}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      {usuario.isOwner ? (
                        <Badge color="#d97706">{t('usuario.fullAccess')}</Badge>
                      ) : usuario.papeis.length === 0 ? (
                        <span className="text-sm text-fg-faint">{t('usuario.noRole')}</span>
                      ) : (
                        usuario.papeis.map(papel => <Badge key={papel.id}>{traduzirTextoSistema(papel.nome)}</Badge>)
                      )}
                    </div>
                  </Td>
                  <Td>
                    {!usuario.isOwner && (
                      <div className="flex gap-1">
                        {podeEditarPapeis(usuario) && (
                          <Button size="sm" variant="ghost" onClick={() => openEdit(usuario)} title={t('usuario.editRoles')}>
                            <Pencil size={14} />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onDelete(usuario)}
                          title={t('actions.delete')}
                          className="text-red-500 hover:text-red-700 dark:hover:text-red-400"
                        >
                          <Trash2 size={14} />
                        </Button>
                        {podeRedefinirSenha && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onRedefinirSenha(usuario)}
                            title={t('usuario.resetPassword')}
                            className="gap-1 ring-1 ring-inset ring-amber-300 bg-surface-muted hover:bg-surface-strong"
                          >
                            <KeyRound size={14} />
                            <OwnerCrown />
                          </Button>
                        )}
                      </div>
                    )}
                  </Td>
                </tr>
              ))
            )}
          </Tbody>
        </Table>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={t('usuario.rolesOf', { name: traduzirTextoSistema(editing?.nome) })}>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            {papeis.length === 0 ? (
              <span className="text-sm text-fg-faint">{t('usuario.noRoles')}</span>
            ) : (
              papeis.map(papel => (
                <label key={papel.id} className="flex items-center gap-1.5 text-sm text-fg-secondary">
                  <input
                    type="checkbox"
                    checked={selectedPapelIds.includes(papel.id)}
                    onChange={e => {
                      setSelectedPapelIds(prev =>
                        e.target.checked ? [...prev, papel.id] : prev.filter(id => id !== papel.id),
                      )
                    }}
                  />
                  {traduzirTextoSistema(papel.nome)}
                </label>
              ))
            )}
          </div>
          <div className="flex gap-3">
            <Button className="flex-1" onClick={handleSave} disabled={isSaving}>
              {isSaving ? t('actions.saving') : t('actions.save')}
            </Button>
            <Button variant="secondary" className="flex-1" onClick={() => setEditing(null)}>
              {t('actions.cancel')}
            </Button>
          </div>
        </div>
      </Modal>
    </Card>
  )
}

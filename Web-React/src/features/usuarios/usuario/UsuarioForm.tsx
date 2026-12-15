import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { usuarioSchema, type UsuarioFormData } from './schemas'
import type { PapelResumo } from '../papel/types'
import Input from '../../../shared/components/ui/Input'
import { traduzirTextoSistema } from '../../../shared/lib/system-text'
import Button from '../../../shared/components/ui/Button'
import { Card } from '../../../shared/components/ui/Card'

interface UsuarioFormProps {
  papeis: PapelResumo[]
  podeAtribuirPapeis: boolean
  onSubmit: (data: UsuarioFormData) => void
  isPending: boolean
}

export function UsuarioForm({ papeis, podeAtribuirPapeis, onSubmit, isPending }: UsuarioFormProps) {
  const { t } = useTranslation('usuarios')
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<UsuarioFormData>({
    resolver: zodResolver(usuarioSchema),
    defaultValues: { nome: '', email: '', senha: '', papelIds: [] },
  })

  return (
    <Card title={t('usuario.formTitle')}>
      <form
        onSubmit={handleSubmit(data => {
          onSubmit(data)
          reset({ nome: '', email: '', senha: '', papelIds: [] })
        })}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label={t('usuario.name')} placeholder={t('usuario.namePlaceholder')} error={errors.nome?.message} {...register('nome')} />
          <Input label={t('usuario.email')} type="email" placeholder={t('usuario.emailPlaceholder')} error={errors.email?.message} {...register('email')} />
          <Input label={t('usuario.initialPassword')} type="password" placeholder={t('usuario.passwordPlaceholder')} error={errors.senha?.message} {...register('senha')} />
        </div>

        <Controller
          name="papelIds"
          control={control}
          render={({ field }) => (
            <div>
              <span className="text-sm font-medium text-fg-soft">{t('usuario.roles')}</span>
              <div className="mt-1 flex flex-wrap gap-3">
                {!podeAtribuirPapeis ? (
                  <span className="text-sm text-fg-faint">{t('usuario.noPermissionToAssign')}</span>
                ) : papeis.length === 0 ? (
                  <span className="text-sm text-fg-faint">{t('usuario.noRoles')}</span>
                ) : (
                  papeis.map(papel => (
                    <label key={papel.id} className="flex items-center gap-1.5 text-sm text-fg-secondary">
                      <input
                        type="checkbox"
                        checked={field.value.includes(papel.id)}
                        onChange={e => {
                          field.onChange(
                            e.target.checked
                              ? [...field.value, papel.id]
                              : field.value.filter(id => id !== papel.id),
                          )
                        }}
                      />
                      {traduzirTextoSistema(papel.nome)}
                    </label>
                  ))
                )}
              </div>
            </div>
          )}
        />

        <Button type="submit" disabled={isPending}>
          {isPending ? t('usuario.submitting') : t('usuario.submit')}
        </Button>
      </form>
    </Card>
  )
}

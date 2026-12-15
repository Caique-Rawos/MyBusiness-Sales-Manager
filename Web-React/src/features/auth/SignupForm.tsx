import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import Input from '../../shared/components/ui/Input'
import Button from '../../shared/components/ui/Button'
import { signupSchema, type SignupFormData } from './schemas'

interface SignupFormProps {
  onSubmit: (data: SignupFormData) => void
  isPending: boolean
}

export function SignupForm({ onSubmit, isPending }: SignupFormProps) {
  const { t } = useTranslation('auth')
  const { register, handleSubmit, formState: { errors } } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label={t('signup.storeName')}
        placeholder={t('signup.storeNamePlaceholder')}
        error={errors.nomeFantasia?.message}
        {...register('nomeFantasia')}
      />
      <Input
        label={t('signup.document')}
        placeholder={t('signup.documentPlaceholder')}
        error={errors.cpfCnpj?.message}
        {...register('cpfCnpj')}
      />
      <Input
        label={t('signup.address')}
        placeholder={t('signup.addressPlaceholder')}
        error={errors.endereco?.message}
        {...register('endereco')}
      />
      <Input
        label={t('signup.name')}
        placeholder={t('signup.namePlaceholder')}
        error={errors.nome?.message}
        {...register('nome')}
      />
      <Input
        label={t('email')}
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label={t('password')}
        type="password"
        autoComplete="new-password"
        error={errors.senha?.message}
        {...register('senha')}
      />
      <Button type="submit" disabled={isPending} className="w-full justify-center">
        {isPending ? t('signup.submitting') : t('signup.submit')}
      </Button>
    </form>
  )
}

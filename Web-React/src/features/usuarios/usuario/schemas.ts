import { z } from 'zod'

export const usuarioSchema = z.object({
  nome: z.string().min(1, 'usuarios:validation.nameRequired'),
  email: z.string().email('usuarios:validation.emailInvalid'),
  senha: z.string().min(6, 'usuarios:validation.passwordMin'),
  papelIds: z.array(z.number()),
})

export type UsuarioFormData = z.infer<typeof usuarioSchema>

export const redefinirSenhaSchema = z
  .object({
    novaSenha: z.string().min(6, 'usuarios:validation.passwordMin'),
    confirmacao: z.string(),
  })
  .refine(data => data.novaSenha === data.confirmacao, {
    message: 'usuarios:validation.passwordMismatch',
    path: ['confirmacao'],
  })

export type RedefinirSenhaFormData = z.infer<typeof redefinirSenhaSchema>

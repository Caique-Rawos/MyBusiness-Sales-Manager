import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('auth:validation.emailInvalid'),
  senha: z.string().min(6, 'auth:validation.passwordMin'),
})

export type LoginFormData = z.infer<typeof loginSchema>

export const signupSchema = z.object({
  nomeFantasia: z.string().min(1, 'auth:validation.storeNameRequired'),
  cpfCnpj: z.string().min(11, 'auth:validation.documentInvalid').max(18, 'auth:validation.documentInvalid'),
  endereco: z.string().min(1, 'auth:validation.addressRequired'),
  nome: z.string().min(1, 'auth:validation.nameRequired'),
  email: z.string().email('auth:validation.emailInvalid'),
  senha: z.string().min(6, 'auth:validation.passwordMin'),
})

export type SignupFormData = z.infer<typeof signupSchema>

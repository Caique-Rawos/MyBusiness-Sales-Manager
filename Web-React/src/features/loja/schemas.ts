import { z } from 'zod'

export const lojaSchema = z.object({
  nomeFantasia: z.string().min(1, 'loja:validation.tradeNameRequired'),
  cpfCnpj: z.string().min(11, 'loja:validation.documentInvalid'),
  ie: z.string().optional(),
  endereco: z.string().min(1, 'loja:validation.addressRequired'),
})

export type LojaFormData = z.infer<typeof lojaSchema>

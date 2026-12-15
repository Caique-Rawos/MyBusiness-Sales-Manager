import { z } from 'zod'

export const clienteSchema = z.object({
  nome: z.string().min(1, 'clientes:validation.nameRequired'),
  cpfCnpj: z.string().min(11, 'clientes:validation.documentInvalid').max(18, 'clientes:validation.documentInvalid'),
  observacao: z.string().optional(),
})

export type ClienteFormData = z.infer<typeof clienteSchema>

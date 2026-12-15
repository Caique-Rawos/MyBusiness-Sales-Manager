import { z } from 'zod'

export const papelSchema = z.object({
  nome: z.string().min(1, 'usuarios:validation.nameRequired'),
  permissaoIds: z.array(z.number()).min(1, 'usuarios:validation.permissionRequired'),
})

export type PapelFormData = z.infer<typeof papelSchema>

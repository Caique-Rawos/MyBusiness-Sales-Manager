import { z } from 'zod'

export const produtoSchema = z.object({
  descricao: z.string().min(1, 'produtos:validation.descriptionRequired'),
  codigoDeBarra: z.string().optional(),
  precoCusto: z.string(),
  precoVenda: z.string(),
  estoque: z.string(),
  unidade: z.string().optional(),
  idCategoria: z.string().min(1, 'produtos:produto.validation.categoryRequired'),
  idRegraFiscal: z.string().min(1, 'produtos:produto.validation.taxRuleRequired'),
})

export type ProdutoFormData = z.infer<typeof produtoSchema>

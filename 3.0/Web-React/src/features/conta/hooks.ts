import { useMutation } from '@tanstack/react-query'
import { contaApi } from './api'
import type { AlterarSenhaData } from './types'

export function useAlterarSenha() {
  return useMutation({ mutationFn: (data: AlterarSenhaData) => contaApi.alterarSenha(data) })
}

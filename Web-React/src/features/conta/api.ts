import http from '../../shared/api/http'
import type { AlterarSenhaData } from './types'

export const contaApi = {
  alterarSenha: (data: AlterarSenhaData) => http.put<void>('/usuarios/me/senha', data).then(r => r.data),
}

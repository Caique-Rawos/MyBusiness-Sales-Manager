import http from '../../shared/api/http'
import type { Funcionario, Ponto } from './types'

export const controlePontoApi = {
  getFuncionarios: () => http.get<Funcionario[]>('/cracha-rfid').then(r => r.data),
  getPontos: (idCracha: number) =>
    http.get<Ponto[]>('/controle-ponto', { params: { idCracha } }).then(r => r.data),
}

export interface Loja {
  id: number
  nomeFantasia: string
  cpfCnpj: string
  ie?: string
  endereco: string
}

export interface ChaveApi {
  prefixo: string
  criadoEm: string
}

export interface ChaveApiGerada extends ChaveApi {
  chave: string
}

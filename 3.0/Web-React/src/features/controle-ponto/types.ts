export interface Funcionario {
  id: number
  nome: string
}

export interface Ponto {
  timestamp: string
}

export interface Marcacao {
  tipo: 'entrada' | 'saida'
  horario: Date
}

export interface DiaPonto {
  data: Date
  marcacoes: Marcacao[]
}

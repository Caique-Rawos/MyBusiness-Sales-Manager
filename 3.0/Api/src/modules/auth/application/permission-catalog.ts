import { PermissaoSeedData } from '../domain/permissao.repository';

const TODAS = ['criar', 'listar', 'editar', 'deletar'] as const;
const SOMENTE_LISTAR = ['listar'] as const;

// `id` e a chave usada no CODIGO (PERMISSOES.LOJA.deletar) -- estavel, nunca muda.
// `chave`/`sufixo` sao os valores que viram string de verdade (no banco, no JWT).
// Renomear `chave` (ex: 'loja' -> 'lojas') ou `sufixo` (ex: 'deletar' -> 'remover')
// só muda esta lista -- nenhum controller que usa PERMISSOES.X.y precisa ser tocado.
const MODULOS = [
  { id: 'CATEGORIA', chave: 'categoria', nome: 'Categoria', acoes: TODAS },
  { id: 'CLIENTE', chave: 'cliente', nome: 'Cliente', acoes: TODAS },
  { id: 'CONTAGEM_CLIENTE', chave: 'contagem-cliente', nome: 'Contagem de clientes', acoes: SOMENTE_LISTAR },
  { id: 'CONTAS_PAGAR', chave: 'contas-pagar', nome: 'Contas a pagar', acoes: TODAS },
  { id: 'CONTAS_RECEBER', chave: 'contas-receber', nome: 'Contas a receber', acoes: TODAS },
  { id: 'CONTROLE_PONTO', chave: 'controle-ponto', nome: 'Controle de ponto', acoes: SOMENTE_LISTAR },
  { id: 'CRACHA_RFID', chave: 'cracha-rfid', nome: 'Crachá RFID', acoes: SOMENTE_LISTAR },
  { id: 'ESTOQUE', chave: 'estoque', nome: 'Estoque', acoes: SOMENTE_LISTAR },
  { id: 'LOJA', chave: 'loja', nome: 'Loja', acoes: TODAS },
  { id: 'PAGAMENTO', chave: 'pagamento', nome: 'Pagamento', acoes: TODAS },
  { id: 'PAPEL', chave: 'papel', nome: 'Papel', acoes: SOMENTE_LISTAR },
  { id: 'PRODUTO', chave: 'produto', nome: 'Produto', acoes: TODAS },
  { id: 'REGRA_FISCAL', chave: 'regra-fiscal', nome: 'Regra fiscal', acoes: TODAS },
  { id: 'STATUS_PAGAMENTO', chave: 'status-pagamento', nome: 'Status de pagamento', acoes: TODAS },
  { id: 'USUARIO', chave: 'usuario', nome: 'Usuário', acoes: TODAS },
  { id: 'VENDA', chave: 'venda', nome: 'Venda', acoes: TODAS },
  { id: 'VENDA_ITEM', chave: 'venda-item', nome: 'Item de venda', acoes: TODAS },
  { id: 'VENDA_RELATORIO', chave: 'venda-relatorio', nome: 'Relatório de vendas', acoes: SOMENTE_LISTAR },
] as const;

const ACOES = {
  criar: { sufixo: 'criar', descricao: 'Criar' },
  listar: { sufixo: 'listar', descricao: 'Listar/visualizar' },
  editar: { sufixo: 'editar', descricao: 'Editar' },
  deletar: { sufixo: 'deletar', descricao: 'Excluir' },
} as const;

type Modulo = (typeof MODULOS)[number];
type AcaoDe<M extends Modulo> = M['acoes'][number];
type ChaveDe<M extends Modulo, A extends AcaoDe<M>> = `${M['chave']}:${(typeof ACOES)[A]['sufixo']}`;

type Permissoes = {
  [M in Modulo as M['id']]: { [A in AcaoDe<M>]: ChaveDe<M, A> };
};

export type PermissaoChave = {
  [M in Modulo as M['id']]: ChaveDe<M, AcaoDe<M>>;
}[Modulo['id']];

// Uso nos controllers: @RequirePermission(PERMISSOES.LOJA.criar)
export const PERMISSOES = Object.fromEntries(
  MODULOS.map((modulo) => [
    modulo.id,
    Object.fromEntries(modulo.acoes.map((acao) => [acao, `${modulo.chave}:${ACOES[acao].sufixo}`])),
  ]),
) as Permissoes;

export const PERMISSION_CATALOG: PermissaoSeedData[] = MODULOS.flatMap((modulo) =>
  modulo.acoes.map((acao) => ({
    chave: `${modulo.chave}:${ACOES[acao].sufixo}`,
    descricao: `${ACOES[acao].descricao} - ${modulo.nome}`,
  })),
);

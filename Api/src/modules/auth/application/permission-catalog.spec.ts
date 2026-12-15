import { PERMISSION_CATALOG, PERMISSOES } from './permission-catalog';

describe('permission-catalog', () => {
  const chaves = PERMISSION_CATALOG.map(({ chave }) => chave);

  it('should offer only "listar" for modules without other protected endpoints', () => {
    const somenteListar = [
      'contagem-cliente',
      'controle-ponto',
      'cracha-rfid',
      'estoque',
      'papel',
      'venda-relatorio',
    ];
    for (const modulo of somenteListar) {
      expect(chaves.filter((chave) => chave.startsWith(`${modulo}:`))).toEqual([
        `${modulo}:listar`,
      ]);
    }
    expect(chaves).toHaveLength(54);
  });

  it('should expose the same keys to controllers and to the seed', () => {
    const expostas = Object.values(PERMISSOES).flatMap((acoes) =>
      Object.values(acoes),
    );
    expect(expostas.sort()).toEqual([...chaves].sort());
    expect(PERMISSOES.USUARIO.editar).toBe('usuario:editar');
  });
});

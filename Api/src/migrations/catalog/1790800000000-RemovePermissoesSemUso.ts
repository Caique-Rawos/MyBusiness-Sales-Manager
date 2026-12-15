import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemovePermissoesSemUso1790800000000 implements MigrationInterface {
  name = 'RemovePermissoesSemUso1790800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM "permissao" WHERE "chave" IN (
        'contagem-cliente:criar', 'contagem-cliente:editar', 'contagem-cliente:deletar',
        'controle-ponto:criar', 'controle-ponto:editar', 'controle-ponto:deletar',
        'cracha-rfid:criar', 'cracha-rfid:editar', 'cracha-rfid:deletar',
        'estoque:criar', 'estoque:editar', 'estoque:deletar',
        'papel:criar', 'papel:editar', 'papel:deletar',
        'venda-relatorio:criar', 'venda-relatorio:editar', 'venda-relatorio:deletar'
      )`,
    );
  }

  public async down(): Promise<void> {}
}

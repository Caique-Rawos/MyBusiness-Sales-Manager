import { MigrationInterface, QueryRunner } from 'typeorm';

export class SaleEntryDescriptionTag1791100000000 implements MigrationInterface {
  name = 'SaleEntryDescriptionTag1791100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "contas_receber" SET "descricao" = 'i18n:SALE_ENTRY' WHERE "descricao" = 'Lançamento de Venda' AND "id_venda" IS NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "contas_receber" SET "descricao" = 'Lançamento de Venda' WHERE "descricao" = 'i18n:SALE_ENTRY'`,
    );
  }
}

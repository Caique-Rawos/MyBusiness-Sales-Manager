import { MigrationInterface, QueryRunner } from 'typeorm';

export class ProductRegistrationReasonTag1791200000000 implements MigrationInterface {
  name = 'ProductRegistrationReasonTag1791200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "movimento_estoque" SET "motivo" = 'i18n:PRODUCT_REGISTRATION' WHERE "motivo" = 'Cadastro de produto'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "movimento_estoque" SET "motivo" = 'Cadastro de produto' WHERE "motivo" = 'i18n:PRODUCT_REGISTRATION'`,
    );
  }
}

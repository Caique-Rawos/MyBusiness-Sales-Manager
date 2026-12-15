import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTenantMoeda1791000000000 implements MigrationInterface {
  name = 'AddTenantMoeda1791000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tenant" ADD "moeda" varchar(3) NOT NULL DEFAULT 'BRL'`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tenant" DROP COLUMN "moeda"`);
  }
}

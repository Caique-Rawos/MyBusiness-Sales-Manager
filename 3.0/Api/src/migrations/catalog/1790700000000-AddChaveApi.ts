import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddChaveApi1790700000000 implements MigrationInterface {
  name = 'AddChaveApi1790700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "chave_api" ("id" SERIAL NOT NULL, "tenantId" integer NOT NULL, "chaveHash" character varying(64) NOT NULL, "prefixo" character varying(20) NOT NULL, "criadoEm" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "UQ_chave_api_tenant" UNIQUE ("tenantId"), CONSTRAINT "UQ_chave_api_hash" UNIQUE ("chaveHash"), CONSTRAINT "PK_chave_api_id" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "chave_api"`);
  }
}

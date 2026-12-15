import { MigrationInterface, QueryRunner } from 'typeorm';

export class SystemTextTags1791100000000 implements MigrationInterface {
  name = 'SystemTextTags1791100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "usuario" SET "nome" = 'i18n:GUEST_NAME' WHERE "isConvidado" AND "nome" = 'Convidado'`,
    );
    await queryRunner.query(
      `UPDATE "papel" SET "nome" = 'i18n:ADMIN_ROLE' WHERE "nome" = 'Administrador' AND "id" = (SELECT MIN("primeiro"."id") FROM "papel" "primeiro" WHERE "primeiro"."tenantId" = "papel"."tenantId")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "papel" SET "nome" = 'Administrador' WHERE "nome" = 'i18n:ADMIN_ROLE'`,
    );
    await queryRunner.query(
      `UPDATE "usuario" SET "nome" = 'Convidado' WHERE "nome" = 'i18n:GUEST_NAME'`,
    );
  }
}

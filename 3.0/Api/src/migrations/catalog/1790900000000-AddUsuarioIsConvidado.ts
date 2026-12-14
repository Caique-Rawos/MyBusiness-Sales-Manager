import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUsuarioIsConvidado1790900000000 implements MigrationInterface {
  name = 'AddUsuarioIsConvidado1790900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "usuario" ADD "isConvidado" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_usuario_convidado" ON "usuario" ("isConvidado") WHERE "isConvidado"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "UQ_usuario_convidado"`);
    await queryRunner.query(`ALTER TABLE "usuario" DROP COLUMN "isConvidado"`);
  }
}

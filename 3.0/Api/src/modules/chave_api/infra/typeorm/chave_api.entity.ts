import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity({ name: 'chave_api' })
@Unique('UQ_chave_api_tenant', ['tenantId'])
@Unique('UQ_chave_api_hash', ['chaveHash'])
export class ChaveApiOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'tenantId', type: 'int' })
  tenantId!: number;

  @Column({ name: 'chaveHash', type: 'varchar', length: 64 })
  chaveHash!: string;

  @Column({ name: 'prefixo', type: 'varchar', length: 20 })
  prefixo!: string;

  @Column({ name: 'criadoEm', type: 'timestamptz' })
  criadoEm!: Date;
}

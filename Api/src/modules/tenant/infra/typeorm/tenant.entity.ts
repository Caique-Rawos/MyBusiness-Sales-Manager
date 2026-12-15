import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Moeda, MOEDA_PADRAO } from '../../domain/moeda';

@Entity({ name: 'tenant' })
export class TenantOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'schemaName', type: 'varchar', length: 63, unique: true })
  schemaName!: string;

  @Column({ name: 'ativo', type: 'boolean', default: true })
  ativo!: boolean;

  @Column({ name: 'moeda', type: 'varchar', length: 3, default: MOEDA_PADRAO })
  moeda!: Moeda;

  @CreateDateColumn({ name: 'criadoEm' })
  criadoEm!: Date;
}

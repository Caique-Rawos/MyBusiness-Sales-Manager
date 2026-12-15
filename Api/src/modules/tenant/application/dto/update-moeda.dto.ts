import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { Moeda, MOEDAS } from '../../domain/moeda';

export class UpdateMoedaDto {
  @ApiProperty({ enum: MOEDAS, example: 'BRL' })
  @IsIn(MOEDAS)
  moeda!: Moeda;
}

import { Inject, Injectable } from '@nestjs/common';
import {
  CONTAGEM_CLIENTE_REPOSITORY,
  ContagemClienteRepository,
} from '../domain/contagem_cliente.repository';
import { AddContagemClienteDto } from './dto/add-contagem_cliente.dto';
import { ContagemCliente } from '../domain/contagem_cliente';

@Injectable()
export class ContagemClienteService {
  constructor(
    @Inject(CONTAGEM_CLIENTE_REPOSITORY)
    private readonly repository: ContagemClienteRepository,
  ) {}

  async add(data: AddContagemClienteDto): Promise<boolean> {
    if (data.autorizado) {
      await this.repository.incrementarHoje();
      return true;
    }
    return false;
  }

  findToday(): Promise<ContagemCliente | null> {
    return this.repository.findToday();
  }
}

import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermission } from '../../auth/presentation/decorators/require-permission.decorator';
import { PERMISSOES } from '../../auth/application/permission-catalog';
import { AutenticarPorChaveApi } from '../../chave_api/presentation/decorators/autenticar-por-chave-api.decorator';
import { AddContagemClienteDto } from '../application/dto/add-contagem_cliente.dto';
import { ContagemCliente } from '../domain/contagem_cliente';
import { ContagemClienteService } from '../application/contagem_cliente.service';

@ApiTags('Customer Count')
@Controller('contagem-cliente')
export class ContagemClienteController {
  constructor(private readonly contagemClienteService: ContagemClienteService) {}

  @ApiOperation({ summary: 'Record a customer entry or exit' })
  @AutenticarPorChaveApi()
  @Post()
  add(@Body() data: AddContagemClienteDto): Promise<boolean> {
    return this.contagemClienteService.add(data);
  }

  @ApiOperation({ summary: 'Get the customer count for today' })
  @RequirePermission(PERMISSOES.CONTAGEM_CLIENTE.listar)
  @Get()
  findToday(): Promise<ContagemCliente | null> {
    return this.contagemClienteService.findToday();
  }
}

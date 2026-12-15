import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermission } from '../../auth/presentation/decorators/require-permission.decorator';
import { PERMISSOES } from '../../auth/application/permission-catalog';
import { StatusPagamentoService } from '../application/status_pagamento.service';
import { CreateStatusPagamentoDto } from '../application/dto/create-status_pagamento.dto';
import { UpdateStatusPagamentoDto } from '../application/dto/update-status_pagamento.dto';
import { StatusPagamento } from '../domain/status_pagamento';

@ApiTags('Payment Statuses')
@Controller('status-pagamento')
export class StatusPagamentoController {
  constructor(private readonly statusPagamentoService: StatusPagamentoService) {}

  @ApiOperation({ summary: 'Create payment status' })
  @RequirePermission(PERMISSOES.STATUS_PAGAMENTO.criar)
  @Post()
  create(@Body() data: CreateStatusPagamentoDto): Promise<StatusPagamento> {
    return this.statusPagamentoService.create(data);
  }

  @ApiOperation({ summary: 'List payment statuses' })
  @RequirePermission(PERMISSOES.STATUS_PAGAMENTO.listar)
  @Get()
  findAll(): Promise<StatusPagamento[]> {
    return this.statusPagamentoService.findAll();
  }

  @ApiOperation({ summary: 'Get payment status by ID' })
  @RequirePermission(PERMISSOES.STATUS_PAGAMENTO.listar)
  @Get(':id')
  findById(@Param('id') id: string): Promise<StatusPagamento> {
    return this.statusPagamentoService.findById(Number(id));
  }

  @ApiOperation({ summary: 'Update payment status' })
  @RequirePermission(PERMISSOES.STATUS_PAGAMENTO.editar)
  @Put(':id')
  update(@Param('id') id: string, @Body() data: UpdateStatusPagamentoDto): Promise<StatusPagamento> {
    return this.statusPagamentoService.update(Number(id), data);
  }

  @ApiOperation({ summary: 'Delete payment status' })
  @RequirePermission(PERMISSOES.STATUS_PAGAMENTO.deletar)
  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.statusPagamentoService.delete(Number(id));
  }
}

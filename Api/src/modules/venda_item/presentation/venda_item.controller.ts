import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { RequirePermission } from '../../auth/presentation/decorators/require-permission.decorator';
import { PERMISSOES } from '../../auth/application/permission-catalog';
import { CreateVendaItemDto } from '../application/dto/create-venda_item.dto';
import { UpdateVendaItemDto } from '../application/dto/update-venda_item.dto';
import { VendaItemService } from '../application/venda_item.service';
import { VendaItem } from '../domain/venda_item';

@ApiTags('Sale Items')
@Controller('venda-item')
export class VendaItemController {
  constructor(private readonly vendaItemService: VendaItemService) {}

  @ApiOperation({ summary: 'Create sale item' })
  @RequirePermission(PERMISSOES.VENDA_ITEM.criar)
  @Post()
  async create(@Body() data: CreateVendaItemDto): Promise<VendaItem> {
    return await this.vendaItemService.create(data);
  }

  @ApiOperation({ summary: 'List all sale items' })
  @RequirePermission(PERMISSOES.VENDA_ITEM.listar)
  @Get()
  findAll(): Promise<VendaItem[]> {
    return this.vendaItemService.findAll();
  }

  @ApiOperation({ summary: 'List items by sale' })
  @ApiQuery({ name: 'id_venda', required: true, type: Number })
  @RequirePermission(PERMISSOES.VENDA_ITEM.listar)
  @Get('venda')
  findByIdVenda(@Query('id_venda') idVenda: number): Promise<VendaItem[]> {
    return this.vendaItemService.findByIdVenda(Number(idVenda));
  }

  @ApiOperation({ summary: 'Get sale item by ID' })
  @RequirePermission(PERMISSOES.VENDA_ITEM.listar)
  @Get(':id')
  findById(@Param('id') id: string): Promise<VendaItem> {
    return this.vendaItemService.findById(Number(id));
  }

  @ApiOperation({ summary: 'Update sale item' })
  @RequirePermission(PERMISSOES.VENDA_ITEM.editar)
  @Put(':id')
  update(@Param('id') id: string, @Body() data: UpdateVendaItemDto): Promise<VendaItem> {
    return this.vendaItemService.update(Number(id), data);
  }

  @ApiOperation({ summary: 'Delete sale item' })
  @RequirePermission(PERMISSOES.VENDA_ITEM.deletar)
  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.vendaItemService.delete(Number(id));
  }
}

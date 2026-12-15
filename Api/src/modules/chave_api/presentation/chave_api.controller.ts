import { Controller, Get, Header, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtPayload } from '../../auth/domain/jwt-payload';
import { CurrentUser } from '../../auth/presentation/decorators/current-user.decorator';
import { OwnerGuard } from '../../auth/presentation/guards/owner.guard';
import {
  ChaveApiGerada,
  ChaveApiService,
} from '../application/chave_api.service';

export interface ChaveApiResposta {
  prefixo: string;
  criadoEm: Date;
}

@ApiTags('Chave de API')
@UseGuards(OwnerGuard)
@Controller('chave-api')
export class ChaveApiController {
  constructor(private readonly chaveApiService: ChaveApiService) {}

  @ApiOperation({
    summary: 'Consultar a chave de API ativa da loja (sem o valor da chave)',
  })
  @Get()
  async find(
    @CurrentUser() user: JwtPayload,
  ): Promise<ChaveApiResposta | null> {
    const chaveApi = await this.chaveApiService.findByTenantId(user.tenantId);
    return (
      chaveApi && { prefixo: chaveApi.prefixo, criadoEm: chaveApi.criadoEm }
    );
  }

  @ApiOperation({
    summary: 'Gerar a chave de API da loja, revogando a anterior',
  })
  @Header('Cache-Control', 'no-store')
  @Post()
  gerar(@CurrentUser() user: JwtPayload): Promise<ChaveApiGerada> {
    return this.chaveApiService.gerar(user.tenantId);
  }
}

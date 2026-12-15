import { Body, Controller, Put, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtPayload } from '../../auth/domain/jwt-payload';
import { CurrentUser } from '../../auth/presentation/decorators/current-user.decorator';
import { OwnerGuard } from '../../auth/presentation/guards/owner.guard';
import { UpdateMoedaDto } from '../application/dto/update-moeda.dto';
import { TenantService } from '../application/tenant.service';
import { Moeda } from '../domain/moeda';

@ApiTags('Tenants')
@Controller('tenants')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @ApiOperation({ summary: 'Change the store currency (owner only)' })
  @UseGuards(OwnerGuard)
  @Put('moeda')
  async alterarMoeda(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateMoedaDto,
  ): Promise<{ moeda: Moeda }> {
    const moeda = await this.tenantService.alterarMoeda(user.tenantId, dto.moeda);
    return { moeda };
  }
}

import { Body, Controller, Post, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { TenantProvisioningService } from '../application/tenant-provisioning.service';
import { SignupDto } from '../application/dto/signup.dto';
import { Public } from './decorators/public.decorator';
import { setRefreshCookie } from './refresh-cookie';

@ApiTags('Tenants')
@Controller('tenants')
export class SignupController {
  constructor(private readonly tenantProvisioningService: TenantProvisioningService) {}

  @Public()
  @ApiOperation({ summary: 'Criar uma nova loja (self-service) e o usuário administrador' })
  @Post('signup')
  async signup(@Body() dto: SignupDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.tenantProvisioningService.signup(dto);
    setRefreshCookie(res, result.refreshToken);
    return {
      accessToken: result.accessToken,
      usuario: result.usuario,
      tenant: result.tenant,
    };
  }
}

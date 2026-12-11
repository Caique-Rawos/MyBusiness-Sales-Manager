import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { TenantConnectionRegistryService } from 'src/shared/tenant/tenant-connection-registry.service';
import { TenantContextService } from 'src/shared/tenant/tenant-context.service';
import { ChaveApiService } from '../../application/chave_api.service';

export const CHAVE_API_HEADER = 'x-api-key';

@Injectable()
export class ChaveApiGuard implements CanActivate {
  constructor(
    private readonly chaveApiService: ChaveApiService,
    private readonly tenantContext: TenantContextService,
    private readonly tenantConnectionRegistry: TenantConnectionRegistryService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const chave = request.headers[CHAVE_API_HEADER];
    if (typeof chave !== 'string' || !chave) {
      throw new UnauthorizedException('Chave de API não informada');
    }

    const tenant = await this.chaveApiService.autenticar(chave);

    await this.tenantConnectionRegistry.ensureDataSource(tenant.schemaName);
    this.tenantContext.setTenant({
      schema: tenant.schemaName,
      tenantId: tenant.id,
    });
    return true;
  }
}

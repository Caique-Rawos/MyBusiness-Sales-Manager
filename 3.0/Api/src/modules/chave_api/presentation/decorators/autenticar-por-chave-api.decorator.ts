import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiSecurity } from '@nestjs/swagger';
import { Public } from '../../../auth/presentation/decorators/public.decorator';
import { ChaveApiGuard } from '../guards/chave-api.guard';

export const CHAVE_API_SECURITY = 'chave-api';

export const AutenticarPorChaveApi = () =>
  applyDecorators(
    Public(),
    UseGuards(ChaveApiGuard),
    ApiSecurity(CHAVE_API_SECURITY),
  );

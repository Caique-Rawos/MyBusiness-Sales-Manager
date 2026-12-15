import { userError } from '../../../../shared/errors/user-error';
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY } from '../decorators/require-permission.decorator';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    if (request.user?.isOwner) {
      return true;
    }

    const permissions: string[] = request.user?.permissions ?? [];
    if (!permissions.includes(required)) {
      throw new ForbiddenException(userError('INSUFFICIENT_PERMISSION'));
    }
    return true;
  }
}

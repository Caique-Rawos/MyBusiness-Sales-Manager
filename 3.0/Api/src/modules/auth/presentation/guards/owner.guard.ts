import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    if (request.user?.isOwner !== true) {
      throw new ForbiddenException(
        'Apenas o dono da loja pode realizar esta ação',
      );
    }
    return true;
  }
}

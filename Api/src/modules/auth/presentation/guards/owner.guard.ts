import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { userError } from '../../../../shared/errors/user-error';

@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    if (request.user?.isOwner !== true) {
      throw new ForbiddenException(userError('OWNER_ONLY'));
    }
    return true;
  }
}

import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Role } from '../../../generated/prisma/enums.js';
import type { AccessTokenPayload } from '../interfaces/jwt-payload.interface.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { ROLES_KEY } from '../decorators/roles.decorator.js';
import { SELF_OR_ADMIN_KEY } from '../decorators/self-or-admin.decorator.js';

type RequestWithUser = Request & { user?: AccessTokenPayload };

function hasRoleField(body: unknown): boolean {
  return (
    typeof body === 'object' &&
    body !== null &&
    'role' in body &&
    (body as Record<string, unknown>)['role'] !== undefined
  );
}

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const roles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const selfOrAdmin = this.reflector.getAllAndOverride<boolean>(
      SELF_OR_ADMIN_KEY,
      [context.getHandler(), context.getClass()],
    );

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

    if (roles && !roles.includes(user.role as Role)) {
      throw new ForbiddenException('Apenas administradores podem realizar esta ação.');
    }

    if (selfOrAdmin) {
      if (user.role !== Role.ADMIN && request.params.id !== user.sub) {
        throw new ForbiddenException('Você só pode acessar os seus próprios dados.');
      }

      if (user.role !== Role.ADMIN && hasRoleField(request.body)) {
        throw new ForbiddenException('Usuários comuns não podem alterar o papel da conta.');
      }
    }

    return true;
  }
}

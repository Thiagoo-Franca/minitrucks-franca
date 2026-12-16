import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../../../generated/prisma/enums.js';
import { Public } from '../decorators/public.decorator.js';
import { Roles } from '../decorators/roles.decorator.js';
import { SelfOrAdmin } from '../decorators/self-or-admin.decorator.js';
import type { AccessTokenPayload } from '../interfaces/jwt-payload.interface.js';
import { AuthorizationGuard } from './authorization.guard.js';

class TestController {
  @Public()
  publicRoute(this: void) {}

  @Roles(Role.ADMIN)
  adminRoute(this: void) {}

  @SelfOrAdmin()
  ownUserRoute(this: void) {}
}

type TestRequest = {
  user?: AccessTokenPayload;
  params: { id?: string };
  body?: unknown;
};

function contextFor(
  handler: () => void,
  request: TestRequest,
): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => TestController,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('AuthorizationGuard', () => {
  let guard: AuthorizationGuard;

  beforeEach(() => {
    guard = new AuthorizationGuard(new Reflector());
  });

  it('allows public routes without a user', () => {
    expect(
      guard.canActivate(
        contextFor(TestController.prototype.publicRoute, { params: {} }),
      ),
    ).toBe(true);
  });

  it('requires a user on protected routes', () => {
    expect(() =>
      guard.canActivate(
        contextFor(TestController.prototype.adminRoute, { params: {} }),
      ),
    ).toThrow(UnauthorizedException);
  });

  it('allows admins on admin-only routes', () => {
    expect(
      guard.canActivate(
        contextFor(TestController.prototype.adminRoute, {
          params: {},
          user: { sub: 'admin-id', role: Role.ADMIN },
        }),
      ),
    ).toBe(true);
  });

  it('rejects regular users on admin-only routes', () => {
    expect(() =>
      guard.canActivate(
        contextFor(TestController.prototype.adminRoute, {
          params: {},
          user: { sub: 'user-id', role: Role.USER },
        }),
      ),
    ).toThrow(ForbiddenException);
  });

  it('allows users to access their own data', () => {
    expect(
      guard.canActivate(
        contextFor(TestController.prototype.ownUserRoute, {
          params: { id: 'user-id' },
          user: { sub: 'user-id', role: Role.USER },
        }),
      ),
    ).toBe(true);
  });

  it('rejects users accessing another user data', () => {
    expect(() =>
      guard.canActivate(
        contextFor(TestController.prototype.ownUserRoute, {
          params: { id: 'other-user-id' },
          user: { sub: 'user-id', role: Role.USER },
        }),
      ),
    ).toThrow(ForbiddenException);
  });

  it('allows admins to access another user data', () => {
    expect(
      guard.canActivate(
        contextFor(TestController.prototype.ownUserRoute, {
          params: { id: 'other-user-id' },
          user: { sub: 'admin-id', role: Role.ADMIN },
        }),
      ),
    ).toBe(true);
  });

  it('prevents regular users from changing their own role', () => {
    expect(() =>
      guard.canActivate(
        contextFor(TestController.prototype.ownUserRoute, {
          params: { id: 'user-id' },
          body: { role: Role.ADMIN },
          user: { sub: 'user-id', role: Role.USER },
        }),
      ),
    ).toThrow(ForbiddenException);
  });
});

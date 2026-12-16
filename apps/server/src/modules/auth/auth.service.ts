import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash } from 'node:crypto';
import type { Response } from 'express';
import { UsersRepository } from '../users/users.repository.js';
import { PasswordService } from '../users/password.service.js';
import { AuthRepository } from './auth.repository.js';
import type { LoginDto } from './dto/login.dto.js';
import { toUserResponseDto } from '../users/dto/user-response.dto.js';
import type {
  AccessTokenPayload,
  RefreshTokenPayload,
} from './interfaces/jwt-payload.interface.js';

export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';

const DUMMY_BCRYPT_HASH =
  '$2b$12$2vzKXO9hTYNZ0W7X3EMFreG2ezTtTNa0VC7xl8MB4k1hlgY8iX6fG';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly authRepository: AuthRepository,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(
    dto: LoginDto,
    response: Response,
    userAgent?: string,
    ip?: string,
  ) {
    const user = await this.usersRepository.findByEmail(dto.email);

    // Sempre verifica a senha para não revelar se o e-mail existe (timing attack).
    const hash = user?.password ?? DUMMY_BCRYPT_HASH;
    const valid = await this.passwordService.verify(dto.password, hash);

    if (!user || !valid) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    return this.issueTokenPair(user, response, userAgent, ip);
  }

  async refresh(
    rawRefreshToken: string,
    response: Response,
    userAgent?: string,
    ip?: string,
  ) {
    const payload = this.verifyRefreshToken(rawRefreshToken);
    const tokenHash = this.hashToken(rawRefreshToken);
    const stored = await this.authRepository.findByTokenHash(tokenHash);

    if (!stored || stored.userId !== payload.sub) {
      throw new UnauthorizedException('Refresh token inválido.');
    }

    // Detecção de reuso: token já revogado sendo reapresentado.
    if (stored.revokedAt) {
      await this.authRepository.revokeAllByUserId(stored.userId);
      throw new UnauthorizedException('Refresh token revogado.');
    }

    if (stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expirado.');
    }

    // Rotaciona: revoga o usado e emite um novo par.
    await this.authRepository.revokeByTokenHash(tokenHash);

    const user = await this.usersRepository.findById(stored.userId);
    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    return this.issueTokenPair(user, response, userAgent, ip);
  }

  async logout(rawRefreshToken: string, response: Response) {
    const tokenHash = this.hashToken(rawRefreshToken);
    await this.authRepository.revokeByTokenHash(tokenHash).catch(() => {
      // Token pode não existir no banco; ignoramos para não vazar informação.
    });
    this.clearCookies(response);
  }

  async logoutAll(userId: string, response: Response) {
    await this.authRepository.revokeAllByUserId(userId);
    this.clearCookies(response);
  }

  async me(userId: string) {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }
    return toUserResponseDto(user);
  }

  // ---------------------------------------------------------------------------
  // Emissão de tokens
  // ---------------------------------------------------------------------------

  private async issueTokenPair(
    user: { id: string; role: string; nome: string; email: string },
    response: Response,
    userAgent?: string,
    ip?: string,
  ) {
    const accessPayload: AccessTokenPayload = {
      sub: user.id,
      role: user.role,
    };
    const refreshPayload: RefreshTokenPayload = { sub: user.id };

    const accessExpiresIn = Number(
      this.configService.getOrThrow('JWT_ACCESS_EXPIRES_IN'),
    );
    const refreshExpiresIn = Number(
      this.configService.getOrThrow('JWT_REFRESH_EXPIRES_IN'),
    );

    const accessToken = await this.jwtService.signAsync(accessPayload, {
      secret: this.configService.getOrThrow('JWT_ACCESS_SECRET'),
      algorithm: 'HS256',
      expiresIn: accessExpiresIn,
    });

    const refreshToken = await this.jwtService.signAsync(refreshPayload, {
      secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
      algorithm: 'HS256',
      expiresIn: refreshExpiresIn,
    });

    const tokenHash = this.hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + refreshExpiresIn * 1000);

    await this.authRepository.saveRefreshToken({
      userId: user.id,
      tokenHash,
      expiresAt,
      userAgent,
      ip,
    });

    const secure = this.configService.get('NODE_ENV') === 'production';

    response.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: accessExpiresIn * 1000,
      path: '/',
    });

    response.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: refreshExpiresIn * 1000,
      path: '/',
    });

    return { message: 'Autenticado com sucesso.' };
  }

  private verifyRefreshToken(token: string): RefreshTokenPayload {
    try {
      return this.jwtService.verify<RefreshTokenPayload>(token, {
        secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido ou expirado.');
    }
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private clearCookies(response: Response) {
    response.clearCookie(ACCESS_TOKEN_COOKIE, { path: '/' });
    response.clearCookie(REFRESH_TOKEN_COOKIE, { path: '/' });
  }
}

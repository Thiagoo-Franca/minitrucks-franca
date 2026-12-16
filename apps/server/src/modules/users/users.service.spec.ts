import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Mocked } from 'vitest';
import { Prisma, Role } from '../../generated/prisma/client.js';
import type { UserResponseDto } from './dto/user-response.dto.js';
import { PasswordService } from './password.service.js';
import { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

const user: UserResponseDto = {
  id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  nome: 'Usuário Teste',
  email: 'usuario@example.com',
  role: Role.USER,
  createdAt: new Date('2026-12-15T12:00:00.000Z'),
  updatedAt: new Date('2026-12-15T12:00:00.000Z'),
};
const userWithPassword = { ...user, password: 'hash-no-banco' };
const passwordHash = '$2b$12$hash-gerado-pelo-bcrypt';

function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError('Erro do Prisma', {
    code,
    clientVersion: '7.10.1',
  });
}

describe('UsersService', () => {
  let service: UsersService;
  let repository: Mocked<UsersRepository>;
  let passwordService: Mocked<PasswordService>;

  beforeEach(async () => {
    repository = {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    passwordService = { hash: vi.fn().mockResolvedValue(passwordHash) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UsersRepository, useValue: repository },
        { provide: PasswordService, useValue: passwordService },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('hashes the password before creating a user', async () => {
    const data = {
      nome: user.nome,
      email: user.email,
      password: 'senha-segura',
      role: user.role,
    };
    repository.create.mockResolvedValue(userWithPassword);

    await expect(service.create(data)).resolves.toEqual(user);
    expect(passwordService.hash.mock.calls).toEqual([['senha-segura']]);
    expect(repository.create.mock.calls).toEqual([
      [{ ...data, password: passwordHash }],
    ]);
    expect(repository.create.mock.calls[0][0].password).not.toBe(data.password);
  });

  it('maps a duplicate email to ConflictException', async () => {
    repository.create.mockRejectedValue(prismaError('P2002'));

    await expect(
      service.create({
        nome: user.nome,
        email: user.email,
        password: 'senha-segura',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('lists users without their passwords', async () => {
    repository.findAll.mockResolvedValue([userWithPassword]);

    const result = await service.findAll();

    expect(result).toEqual([user]);
    expect(result[0]).not.toHaveProperty('password');
  });

  it('returns a user by id without the password', async () => {
    repository.findById.mockResolvedValue(userWithPassword);

    const result = await service.findOne(user.id);

    expect(result).toEqual(user);
    expect(result).not.toHaveProperty('password');
    expect(repository.findById.mock.calls).toEqual([[user.id]]);
  });

  it('throws NotFoundException when the user does not exist', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.findOne(user.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates a user without hashing when the password is unchanged', async () => {
    repository.update.mockResolvedValue(userWithPassword);

    await expect(service.update(user.id, { nome: user.nome })).resolves.toEqual(
      user,
    );
    expect(passwordService.hash.mock.calls).toHaveLength(0);
    expect(repository.update.mock.calls).toEqual([
      [user.id, { nome: user.nome }],
    ]);
  });

  it('hashes a new password before updating a user', async () => {
    repository.update.mockResolvedValue(userWithPassword);

    await expect(
      service.update(user.id, { password: 'nova-senha-segura' }),
    ).resolves.toEqual(user);
    expect(passwordService.hash.mock.calls).toEqual([['nova-senha-segura']]);
    expect(repository.update.mock.calls).toEqual([
      [user.id, { password: passwordHash }],
    ]);
  });

  it('maps an update for a missing user to NotFoundException', async () => {
    repository.update.mockRejectedValue(prismaError('P2025'));

    await expect(
      service.update(user.id, { nome: user.nome }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deletes a user', async () => {
    repository.delete.mockResolvedValue(undefined);

    await expect(service.remove(user.id)).resolves.toBeUndefined();
    expect(repository.delete.mock.calls).toEqual([[user.id]]);
  });

  it('maps linked miniatures during deletion to ConflictException', async () => {
    repository.delete.mockRejectedValue(prismaError('P2003'));

    await expect(service.remove(user.id)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});

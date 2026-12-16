import {
  type INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { Mocked } from 'vitest';
import { Role } from '../../generated/prisma/client.js';
import type { UserResponseDto } from './dto/user-response.dto.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

const userId = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
const user: UserResponseDto = {
  id: userId,
  nome: 'Usuário Teste',
  email: 'usuario@example.com',
  role: Role.USER,
  createdAt: new Date('2026-12-15T12:00:00.000Z'),
  updatedAt: new Date('2026-12-15T12:00:00.000Z'),
};

describe('UsersController', () => {
  let app: INestApplication;
  let service: Mocked<UsersService>;

  beforeEach(async () => {
    service = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    const module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: service }],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('creates a user and normalizes the email', async () => {
    service.create.mockResolvedValue(user);

    await request(app.getHttpServer())
      .post('/users')
      .send({
        nome: ' Usuário Teste ',
        email: 'USUARIO@EXAMPLE.COM',
        password: 'senha-segura',
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.id).toBe(userId);
        expect(body).not.toHaveProperty('password');
      });

    expect(service.create.mock.calls).toEqual([
      [
        {
          nome: 'Usuário Teste',
          email: 'usuario@example.com',
          password: 'senha-segura',
        },
      ],
    ]);
  });

  it('rejects a create body without a password', async () => {
    await request(app.getHttpServer())
      .post('/users')
      .send({ nome: user.nome, email: user.email })
      .expect(400);

    expect(service.create.mock.calls).toHaveLength(0);
  });

  it('rejects a password longer than 72 bytes', async () => {
    await request(app.getHttpServer())
      .post('/users')
      .send({
        nome: user.nome,
        email: user.email,
        password: '🔑'.repeat(19),
      })
      .expect(400);

    expect(service.create.mock.calls).toHaveLength(0);
  });

  it('rejects an invalid create body', async () => {
    await request(app.getHttpServer())
      .post('/users')
      .send({ nome: '', email: 'invalido', password: 'senha-segura' })
      .expect(400);

    expect(service.create.mock.calls).toHaveLength(0);
  });

  it('lists users without their passwords', async () => {
    service.findAll.mockResolvedValue([user]);

    await request(app.getHttpServer())
      .get('/users')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].id).toBe(userId);
        expect(body[0]).not.toHaveProperty('password');
      });
  });

  it('finds a user by UUID without returning the password', async () => {
    service.findOne.mockResolvedValue(user);

    await request(app.getHttpServer())
      .get(`/users/${userId}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).not.toHaveProperty('password');
      });

    expect(service.findOne.mock.calls).toEqual([[userId]]);
  });

  it('rejects an invalid UUID', async () => {
    await request(app.getHttpServer()).get('/users/123').expect(400);

    expect(service.findOne.mock.calls).toHaveLength(0);
  });

  it('updates a user', async () => {
    service.update.mockResolvedValue(user);

    await request(app.getHttpServer())
      .patch(`/users/${userId}`)
      .send({ nome: 'Novo Nome' })
      .expect(200);

    expect(service.update.mock.calls).toEqual([
      [userId, { nome: 'Novo Nome' }],
    ]);
  });

  it('accepts a new password for the service to hash', async () => {
    service.update.mockResolvedValue(user);

    await request(app.getHttpServer())
      .patch(`/users/${userId}`)
      .send({ password: 'nova-senha-segura' })
      .expect(200);

    expect(service.update.mock.calls).toEqual([
      [userId, { password: 'nova-senha-segura' }],
    ]);
  });

  it('rejects an empty update', async () => {
    await request(app.getHttpServer())
      .patch(`/users/${userId}`)
      .send({})
      .expect(400);

    expect(service.update.mock.calls).toHaveLength(0);
  });

  it('deletes a user with 204 No Content', async () => {
    service.remove.mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .delete(`/users/${userId}`)
      .expect(204)
      .expect({});

    expect(service.remove.mock.calls).toEqual([[userId]]);
  });
});

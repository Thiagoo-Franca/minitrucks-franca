import {
  type INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { Mocked } from 'vitest';
import { MiniatureStatus } from '../../generated/prisma/enums.js';
import type { MiniatureResponseDto } from './dto/miniature-response.dto.js';
import { MiniaturesController } from './miniatures.controller.js';
import { MiniaturesService } from './miniatures.service.js';

const miniature: MiniatureResponseDto = {
  id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  autorId: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
  categoryId: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  slug: 'caminhao-vermelho',
  titulo: 'Caminhão Vermelho',
  marca: 'Scania',
  modelo: 'R450',
  escala: 24,
  descricao: 'Miniatura detalhada em vermelho.',
  status: MiniatureStatus.DRAFT,
  publicadoEm: null,
  createdAt: new Date('2026-12-15T12:00:00.000Z'),
  updatedAt: new Date('2026-12-15T12:00:00.000Z'),
};
const createData = {
  autorId: miniature.autorId,
  categoryId: miniature.categoryId,
  titulo: ' Caminhão Vermelho ',
  marca: 'Scania',
  modelo: 'R450',
  escala: 24,
  descricao: 'Miniatura detalhada em vermelho.',
};

describe('MiniaturesController', () => {
  let app: INestApplication;
  let service: Mocked<MiniaturesService>;

  beforeEach(async () => {
    service = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    const module = await Test.createTestingModule({
      controllers: [MiniaturesController],
      providers: [{ provide: MiniaturesService, useValue: service }],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('creates a miniature without accepting slug or publication date from the client', async () => {
    service.create.mockResolvedValue(miniature);

    await request(app.getHttpServer())
      .post('/miniatures')
      .send({
        ...createData,
        slug: 'slug-informado-pelo-cliente',
        publicadoEm: '2026-12-15T12:00:00.000Z',
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.slug).toBe(miniature.slug);
        expect(body.publicadoEm).toBeNull();
      });

    expect(service.create.mock.calls).toEqual([
      [{ ...createData, titulo: miniature.titulo }],
    ]);
  });

  it('rejects an invalid create body', async () => {
    await request(app.getHttpServer())
      .post('/miniatures')
      .send({ ...createData, autorId: 'invalido', escala: 0, descricao: '' })
      .expect(400);

    expect(service.create.mock.calls).toHaveLength(0);
  });

  it('lists miniatures', async () => {
    service.findAll.mockResolvedValue([miniature]);

    await request(app.getHttpServer())
      .get('/miniatures')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].id).toBe(miniature.id);
      });
  });

  it('finds a miniature by UUID', async () => {
    service.findOne.mockResolvedValue(miniature);

    await request(app.getHttpServer())
      .get(`/miniatures/${miniature.id}`)
      .expect(200);

    expect(service.findOne.mock.calls).toEqual([[miniature.id]]);
  });

  it('rejects an invalid UUID', async () => {
    await request(app.getHttpServer()).get('/miniatures/123').expect(400);

    expect(service.findOne.mock.calls).toHaveLength(0);
  });

  it('updates a miniature', async () => {
    service.update.mockResolvedValue(miniature);

    await request(app.getHttpServer())
      .patch(`/miniatures/${miniature.id}`)
      .send({ titulo: 'Novo título', escala: 18 })
      .expect(200);

    expect(service.update.mock.calls).toEqual([
      [miniature.id, { titulo: 'Novo título', escala: 18 }],
    ]);
  });

  it('rejects an empty update', async () => {
    await request(app.getHttpServer())
      .patch(`/miniatures/${miniature.id}`)
      .send({})
      .expect(400);

    expect(service.update.mock.calls).toHaveLength(0);
  });

  it('deletes a miniature with 204 No Content', async () => {
    service.remove.mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .delete(`/miniatures/${miniature.id}`)
      .expect(204)
      .expect({});

    expect(service.remove.mock.calls).toEqual([[miniature.id]]);
  });
});

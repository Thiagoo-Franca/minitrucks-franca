import {
  type INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { Mocked } from 'vitest';
import { MidiaTipo } from '../../generated/prisma/enums.js';
import type { MidiaResponseDto } from './dto/midia-response.dto.js';
import { MidiasController } from './midias.controller.js';
import { MidiasService } from './midias.service.js';

const midia: MidiaResponseDto = {
  id: '0f8fad5b-d9cb-469f-a165-70867728950c',
  miniaturaId: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  tipo: MidiaTipo.MINIATURA,
  url: 'https://cdn.example.com/miniatures/front.jpg',
  storageKey: 'miniatures/front.jpg',
  alt: 'Frente da miniatura',
  posicao: 0,
  createdAt: new Date('2026-12-15T12:00:00.000Z'),
};

const createData = {
  miniaturaId: midia.miniaturaId,
  tipo: midia.tipo,
  url: ` ${midia.url} `,
  storageKey: ` ${midia.storageKey} `,
  alt: ` ${midia.alt} `,
  posicao: midia.posicao,
};

describe('MidiasController', () => {
  let app: INestApplication;
  let service: Mocked<MidiasService>;

  beforeEach(async () => {
    service = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    const module = await Test.createTestingModule({
      controllers: [MidiasController],
      providers: [{ provide: MidiasService, useValue: service }],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('creates a midia without accepting id or creation date from the client', async () => {
    service.create.mockResolvedValue(midia);

    await request(app.getHttpServer())
      .post('/midias')
      .send({
        ...createData,
        id: midia.id,
        createdAt: '2026-12-15T12:00:00.000Z',
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.id).toBe(midia.id);
        expect(body.storageKey).toBe(midia.storageKey);
      });

    expect(service.create.mock.calls).toEqual([
      [
        {
          miniaturaId: midia.miniaturaId,
          tipo: midia.tipo,
          url: midia.url,
          storageKey: midia.storageKey,
          alt: midia.alt,
          posicao: midia.posicao,
        },
      ],
    ]);
  });

  it('rejects an invalid create body', async () => {
    await request(app.getHttpServer())
      .post('/midias')
      .send({
        ...createData,
        miniaturaId: 'invalido',
        tipo: 'VIDEO',
        url: 'ftp://cdn.example.com/front.jpg',
        storageKey: '',
        posicao: -1,
      })
      .expect(400);

    expect(service.create.mock.calls).toHaveLength(0);
  });

  it('lists midias', async () => {
    service.findAll.mockResolvedValue([midia]);

    await request(app.getHttpServer())
      .get('/midias')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].id).toBe(midia.id);
      });
  });

  it('finds a midia by UUID', async () => {
    service.findOne.mockResolvedValue(midia);

    await request(app.getHttpServer()).get(`/midias/${midia.id}`).expect(200);

    expect(service.findOne.mock.calls).toEqual([[midia.id]]);
  });

  it('rejects an invalid UUID', async () => {
    await request(app.getHttpServer()).get('/midias/123').expect(400);

    expect(service.findOne.mock.calls).toHaveLength(0);
  });

  it('updates midia metadata and allows clearing alt', async () => {
    service.update.mockResolvedValue({ ...midia, alt: null, posicao: 2 });

    await request(app.getHttpServer())
      .patch(`/midias/${midia.id}`)
      .send({ alt: null, posicao: 2 })
      .expect(200);

    expect(service.update.mock.calls).toEqual([
      [midia.id, { alt: null, posicao: 2 }],
    ]);
  });

  it('rejects an empty update', async () => {
    await request(app.getHttpServer())
      .patch(`/midias/${midia.id}`)
      .send({})
      .expect(400);

    expect(service.update.mock.calls).toHaveLength(0);
  });

  it('deletes a midia with 204 No Content', async () => {
    service.remove.mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .delete(`/midias/${midia.id}`)
      .expect(204)
      .expect({});

    expect(service.remove.mock.calls).toEqual([[midia.id]]);
  });
});

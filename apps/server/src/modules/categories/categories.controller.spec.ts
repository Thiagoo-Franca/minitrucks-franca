import {
  type INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { Mocked } from 'vitest';
import { CategoriesController } from './categories.controller.js';
import { CategoriesService } from './categories.service.js';
import type { CategoryResponseDto } from './dto/category-response.dto.js';

const category: CategoryResponseDto = {
  id: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  name: 'Caminhões',
  slug: 'caminhoes',
  createdAt: new Date('2026-12-15T12:00:00.000Z'),
  updatedAt: new Date('2026-12-15T12:00:00.000Z'),
};

describe('CategoriesController', () => {
  let app: INestApplication;
  let service: Mocked<CategoriesService>;

  beforeEach(async () => {
    service = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    const module = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [{ provide: CategoriesService, useValue: service }],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('creates a category without accepting a slug from the client', async () => {
    service.create.mockResolvedValue(category);

    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: ' Caminhões ', slug: 'slug-informado-pelo-cliente' })
      .expect(201)
      .expect(({ body }) => {
        expect(body.slug).toBe(category.slug);
      });

    expect(service.create.mock.calls).toEqual([[{ name: category.name }]]);
  });

  it('rejects an invalid create body', async () => {
    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: '   ' })
      .expect(400);

    expect(service.create.mock.calls).toHaveLength(0);
  });

  it('lists categories', async () => {
    service.findAll.mockResolvedValue([category]);

    await request(app.getHttpServer())
      .get('/categories')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].id).toBe(category.id);
      });
  });

  it('finds a category by UUID', async () => {
    service.findOne.mockResolvedValue(category);

    await request(app.getHttpServer())
      .get(`/categories/${category.id}`)
      .expect(200);

    expect(service.findOne.mock.calls).toEqual([[category.id]]);
  });

  it('rejects an invalid UUID', async () => {
    await request(app.getHttpServer()).get('/categories/123').expect(400);

    expect(service.findOne.mock.calls).toHaveLength(0);
  });

  it('updates a category', async () => {
    service.update.mockResolvedValue(category);

    await request(app.getHttpServer())
      .patch(`/categories/${category.id}`)
      .send({ name: 'Tratores' })
      .expect(200);

    expect(service.update.mock.calls).toEqual([
      [category.id, { name: 'Tratores' }],
    ]);
  });

  it('rejects an empty update', async () => {
    await request(app.getHttpServer())
      .patch(`/categories/${category.id}`)
      .send({})
      .expect(400);

    expect(service.update.mock.calls).toHaveLength(0);
  });

  it('deletes a category with 204 No Content', async () => {
    service.remove.mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .delete(`/categories/${category.id}`)
      .expect(204)
      .expect({});

    expect(service.remove.mock.calls).toEqual([[category.id]]);
  });
});

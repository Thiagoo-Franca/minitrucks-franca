import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Mocked } from 'vitest';
import { MiniatureStatus, Prisma } from '../../generated/prisma/client.js';
import type { MiniatureResponseDto } from './dto/miniature-response.dto.js';
import { MiniaturesRepository } from './miniatures.repository.js';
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
const publishedAt = new Date('2026-12-15T13:00:00.000Z');
const publishedMiniature: MiniatureResponseDto = {
  ...miniature,
  status: MiniatureStatus.PUBLISHED,
  publicadoEm: publishedAt,
};

function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError('Erro do Prisma', {
    code,
    clientVersion: '7.10.1',
  });
}

describe('MiniaturesService', () => {
  let service: MiniaturesService;
  let repository: Mocked<MiniaturesRepository>;

  beforeEach(async () => {
    repository = {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      findSlugs: vi.fn().mockResolvedValue([]),
      update: vi.fn(),
      delete: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MiniaturesService,
        { provide: MiniaturesRepository, useValue: repository },
      ],
    }).compile();

    service = module.get<MiniaturesService>(MiniaturesService);
  });

  it('creates a draft miniature with a slug generated from the title', async () => {
    const data = {
      autorId: miniature.autorId,
      categoryId: miniature.categoryId,
      titulo: miniature.titulo,
      marca: miniature.marca,
      modelo: miniature.modelo,
      escala: miniature.escala,
      descricao: miniature.descricao,
    };
    repository.create.mockResolvedValue(miniature);

    await expect(service.create(data)).resolves.toEqual(miniature);

    expect(repository.findSlugs.mock.calls).toEqual([['caminhao-vermelho']]);
    expect(repository.create.mock.calls).toEqual([
      [
        {
          ...data,
          slug: 'caminhao-vermelho',
          status: MiniatureStatus.DRAFT,
          publicadoEm: null,
        },
      ],
    ]);
  });

  it('adds a numeric suffix when the generated slug already exists', async () => {
    repository.findSlugs.mockResolvedValue([
      'caminhao-vermelho',
      'caminhao-vermelho-2',
    ]);
    repository.create.mockResolvedValue({
      ...miniature,
      slug: 'caminhao-vermelho-3',
    });

    await service.create({
      autorId: miniature.autorId,
      categoryId: miniature.categoryId,
      titulo: miniature.titulo,
      marca: miniature.marca,
      modelo: miniature.modelo,
      escala: miniature.escala,
      descricao: miniature.descricao,
    });

    expect(repository.create.mock.calls[0][0].slug).toBe('caminhao-vermelho-3');
  });

  it('sets the publication date when creating a published miniature', async () => {
    repository.create.mockResolvedValue(publishedMiniature);

    await service.create({
      autorId: miniature.autorId,
      categoryId: miniature.categoryId,
      titulo: miniature.titulo,
      marca: miniature.marca,
      modelo: miniature.modelo,
      escala: miniature.escala,
      descricao: miniature.descricao,
      status: MiniatureStatus.PUBLISHED,
    });

    expect(repository.create.mock.calls[0][0].status).toBe(
      MiniatureStatus.PUBLISHED,
    );
    expect(repository.create.mock.calls[0][0].publicadoEm).toBeInstanceOf(Date);
  });

  it('retries slug generation after a unique constraint race', async () => {
    repository.findSlugs
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce(['caminhao-vermelho']);
    repository.create
      .mockRejectedValueOnce(prismaError('P2002'))
      .mockResolvedValueOnce({ ...miniature, slug: 'caminhao-vermelho-2' });

    await expect(
      service.create({
        autorId: miniature.autorId,
        categoryId: miniature.categoryId,
        titulo: miniature.titulo,
        marca: miniature.marca,
        modelo: miniature.modelo,
        escala: miniature.escala,
        descricao: miniature.descricao,
      }),
    ).resolves.toMatchObject({ slug: 'caminhao-vermelho-2' });

    expect(repository.create.mock.calls).toHaveLength(2);
  });

  it('maps an invalid author or category to BadRequestException', async () => {
    repository.create.mockRejectedValue(prismaError('P2003'));

    await expect(
      service.create({
        autorId: miniature.autorId,
        categoryId: miniature.categoryId,
        titulo: miniature.titulo,
        marca: miniature.marca,
        modelo: miniature.modelo,
        escala: miniature.escala,
        descricao: miniature.descricao,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('lists miniatures', async () => {
    repository.findAll.mockResolvedValue([miniature]);

    await expect(service.findAll()).resolves.toEqual([miniature]);
  });

  it('returns a miniature by id', async () => {
    repository.findById.mockResolvedValue(miniature);

    await expect(service.findOne(miniature.id)).resolves.toEqual(miniature);
    expect(repository.findById.mock.calls).toEqual([[miniature.id]]);
  });

  it('throws NotFoundException when the miniature does not exist', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.findOne(miniature.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('does not change the slug when updating the title', async () => {
    repository.findById.mockResolvedValue(publishedMiniature);
    repository.update.mockResolvedValue({
      ...publishedMiniature,
      titulo: 'Caminhão Azul',
    });

    await service.update(miniature.id, { titulo: 'Caminhão Azul' });

    expect(repository.update.mock.calls).toEqual([
      [miniature.id, { titulo: 'Caminhão Azul' }],
    ]);
  });

  it('sets the publication date only on the first publication', async () => {
    repository.findById.mockResolvedValue(publishedMiniature);
    repository.update.mockResolvedValue(publishedMiniature);

    await service.update(miniature.id, {
      status: MiniatureStatus.PUBLISHED,
    });

    expect(repository.update.mock.calls).toEqual([
      [
        miniature.id,
        {
          status: MiniatureStatus.PUBLISHED,
          publicadoEm: publishedAt,
        },
      ],
    ]);
  });

  it('clears the publication date when returning to draft', async () => {
    repository.findById.mockResolvedValue(publishedMiniature);
    repository.update.mockResolvedValue(miniature);

    await service.update(miniature.id, { status: MiniatureStatus.DRAFT });

    expect(repository.update.mock.calls).toEqual([
      [miniature.id, { status: MiniatureStatus.DRAFT, publicadoEm: null }],
    ]);
  });

  it('preserves the publication date when archiving', async () => {
    repository.findById.mockResolvedValue(publishedMiniature);
    repository.update.mockResolvedValue({
      ...publishedMiniature,
      status: MiniatureStatus.ARCHIVED,
    });

    await service.update(miniature.id, {
      status: MiniatureStatus.ARCHIVED,
    });

    expect(repository.update.mock.calls).toEqual([
      [
        miniature.id,
        {
          status: MiniatureStatus.ARCHIVED,
          publicadoEm: publishedAt,
        },
      ],
    ]);
  });

  it('throws NotFoundException when updating a missing miniature', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(
      service.update(miniature.id, { titulo: 'Novo título' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.update.mock.calls).toHaveLength(0);
  });

  it('deletes a miniature', async () => {
    repository.delete.mockResolvedValue(undefined);

    await expect(service.remove(miniature.id)).resolves.toBeUndefined();
    expect(repository.delete.mock.calls).toEqual([[miniature.id]]);
  });

  it('maps deleting a missing miniature to NotFoundException', async () => {
    repository.delete.mockRejectedValue(prismaError('P2025'));

    await expect(service.remove(miniature.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

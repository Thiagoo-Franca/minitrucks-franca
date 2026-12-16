import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Mocked } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import type { CategoryResponseDto } from './dto/category-response.dto.js';
import { CategoriesRepository } from './categories.repository.js';
import { CategoriesService } from './categories.service.js';

const category: CategoryResponseDto = {
  id: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  name: 'Caminhões',
  slug: 'caminhoes',
  createdAt: new Date('2026-12-15T12:00:00.000Z'),
  updatedAt: new Date('2026-12-15T12:00:00.000Z'),
};

function prismaError(code: string, target?: string[]) {
  return new Prisma.PrismaClientKnownRequestError('Erro do Prisma', {
    code,
    clientVersion: '7.10.1',
    meta: { target },
  });
}

describe('CategoriesService', () => {
  let service: CategoriesService;
  let repository: Mocked<CategoriesRepository>;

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
        CategoriesService,
        { provide: CategoriesRepository, useValue: repository },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  it('creates a category with a slug generated from the name', async () => {
    repository.create.mockResolvedValue(category);

    await expect(service.create({ name: category.name })).resolves.toEqual(
      category,
    );

    expect(repository.findSlugs.mock.calls).toEqual([['caminhoes']]);
    expect(repository.create.mock.calls).toEqual([
      [{ name: category.name, slug: category.slug }],
    ]);
  });

  it('adds a numeric suffix when the generated slug already exists', async () => {
    repository.findSlugs.mockResolvedValue(['caminhoes', 'caminhoes-2']);
    repository.create.mockResolvedValue({ ...category, slug: 'caminhoes-3' });

    await service.create({ name: category.name });

    expect(repository.create.mock.calls[0][0].slug).toBe('caminhoes-3');
  });

  it('uses the fallback slug for names without slug characters', async () => {
    repository.create.mockResolvedValue({ ...category, slug: 'categoria' });

    await service.create({ name: '!!!' });

    expect(repository.findSlugs.mock.calls).toEqual([['categoria']]);
    expect(repository.create.mock.calls[0][0].slug).toBe('categoria');
  });

  it('retries slug generation after a unique constraint race', async () => {
    repository.findSlugs
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce(['caminhoes']);
    repository.create
      .mockRejectedValueOnce(prismaError('P2002', ['slug']))
      .mockResolvedValueOnce({ ...category, slug: 'caminhoes-2' });

    await expect(
      service.create({ name: category.name }),
    ).resolves.toMatchObject({ slug: 'caminhoes-2' });

    expect(repository.create.mock.calls).toHaveLength(2);
  });

  it('maps a duplicate name to ConflictException without slug retries', async () => {
    repository.create.mockRejectedValue(prismaError('P2002', ['name']));

    await expect(
      service.create({ name: category.name }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(repository.create.mock.calls).toHaveLength(1);
  });

  it('lists categories', async () => {
    repository.findAll.mockResolvedValue([category]);

    await expect(service.findAll()).resolves.toEqual([category]);
  });

  it('returns a category by id', async () => {
    repository.findById.mockResolvedValue(category);

    await expect(service.findOne(category.id)).resolves.toEqual(category);
    expect(repository.findById.mock.calls).toEqual([[category.id]]);
  });

  it('throws NotFoundException when the category does not exist', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.findOne(category.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('does not change the slug when updating the name', async () => {
    repository.findById.mockResolvedValue(category);
    repository.update.mockResolvedValue({ ...category, name: 'Tratores' });

    await service.update(category.id, { name: 'Tratores' });

    expect(repository.update.mock.calls).toEqual([
      [category.id, { name: 'Tratores' }],
    ]);
    expect(repository.findSlugs.mock.calls).toHaveLength(0);
  });

  it('maps a duplicate name on update to ConflictException', async () => {
    repository.findById.mockResolvedValue(category);
    repository.update.mockRejectedValue(prismaError('P2002'));

    await expect(
      service.update(category.id, { name: 'Outra categoria' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws NotFoundException when updating a missing category', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(
      service.update(category.id, { name: 'Novo nome' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.update.mock.calls).toHaveLength(0);
  });

  it('deletes a category', async () => {
    repository.delete.mockResolvedValue(undefined);

    await expect(service.remove(category.id)).resolves.toBeUndefined();
    expect(repository.delete.mock.calls).toEqual([[category.id]]);
  });

  it('maps deleting a missing category to NotFoundException', async () => {
    repository.delete.mockRejectedValue(prismaError('P2025'));

    await expect(service.remove(category.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('maps deleting a linked category to ConflictException', async () => {
    repository.delete.mockRejectedValue(prismaError('P2003'));

    await expect(service.remove(category.id)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});

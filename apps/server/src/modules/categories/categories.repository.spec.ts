import { Test } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CategoriesRepository } from './categories.repository.js';

const category = {
  id: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
  name: 'Caminhões',
  slug: 'caminhoes',
  createdAt: new Date('2026-12-15T12:00:00.000Z'),
  updatedAt: new Date('2026-12-15T12:00:00.000Z'),
};
const selection = {
  id: true,
  name: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
} as const;

describe('CategoriesRepository', () => {
  let repository: CategoriesRepository;
  let prisma: {
    category: {
      create: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(async () => {
    prisma = {
      category: {
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
    };

    const module = await Test.createTestingModule({
      providers: [
        CategoriesRepository,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    repository = module.get(CategoriesRepository);
  });

  it('creates a category with the explicit response selection', async () => {
    prisma.category.create.mockResolvedValue(category);
    const data = { name: category.name, slug: category.slug };

    await expect(repository.create(data)).resolves.toEqual(category);
    expect(prisma.category.create.mock.calls).toEqual([
      [{ data, select: selection }],
    ]);
  });

  it('lists categories ordered by name', async () => {
    prisma.category.findMany.mockResolvedValue([category]);

    await expect(repository.findAll()).resolves.toEqual([category]);
    expect(prisma.category.findMany.mock.calls).toEqual([
      [{ select: selection, orderBy: { name: 'asc' } }],
    ]);
  });

  it('finds a category by id', async () => {
    prisma.category.findUnique.mockResolvedValue(category);

    await expect(repository.findById(category.id)).resolves.toEqual(category);
    expect(prisma.category.findUnique.mock.calls).toEqual([
      [{ where: { id: category.id }, select: selection }],
    ]);
  });

  it('finds the base slug and its numeric variants', async () => {
    prisma.category.findMany.mockResolvedValue([{ slug: category.slug }]);

    await expect(repository.findSlugs('caminhoes')).resolves.toEqual([
      'caminhoes',
    ]);
    expect(prisma.category.findMany.mock.calls).toEqual([
      [
        {
          where: {
            OR: [{ slug: 'caminhoes' }, { slug: { startsWith: 'caminhoes-' } }],
          },
          select: { slug: true },
        },
      ],
    ]);
  });

  it('updates only the supplied category fields', async () => {
    prisma.category.update.mockResolvedValue(category);

    await expect(
      repository.update(category.id, { name: 'Tratores' }),
    ).resolves.toEqual(category);
    expect(prisma.category.update.mock.calls).toEqual([
      [
        {
          where: { id: category.id },
          data: { name: 'Tratores' },
          select: selection,
        },
      ],
    ]);
  });

  it('deletes a category by id', async () => {
    prisma.category.delete.mockResolvedValue(undefined);

    await expect(repository.delete(category.id)).resolves.toBeUndefined();
    expect(prisma.category.delete.mock.calls).toEqual([
      [{ where: { id: category.id } }],
    ]);
  });
});

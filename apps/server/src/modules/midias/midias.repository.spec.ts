import { Test } from '@nestjs/testing';
import { MidiaTipo } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { MidiasRepository } from './midias.repository.js';

const midia = {
  id: '0f8fad5b-d9cb-469f-a165-70867728950c',
  miniaturaId: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  tipo: MidiaTipo.MINIATURA,
  url: 'https://cdn.example.com/miniatures/front.jpg',
  storageKey: 'miniatures/front.jpg',
  alt: 'Frente da miniatura',
  posicao: 0,
  createdAt: new Date('2026-12-15T12:00:00.000Z'),
};

const selection = {
  id: true,
  miniaturaId: true,
  tipo: true,
  url: true,
  storageKey: true,
  alt: true,
  posicao: true,
  createdAt: true,
} as const;

describe('MidiasRepository', () => {
  let repository: MidiasRepository;
  let prisma: {
    midia: {
      create: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(async () => {
    prisma = {
      midia: {
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
    };

    const module = await Test.createTestingModule({
      providers: [
        MidiasRepository,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    repository = module.get(MidiasRepository);
  });

  it('creates a midia with the explicit response selection', async () => {
    prisma.midia.create.mockResolvedValue(midia);
    const data = {
      miniaturaId: midia.miniaturaId,
      tipo: midia.tipo,
      url: midia.url,
      storageKey: midia.storageKey,
      alt: midia.alt,
      posicao: midia.posicao,
    };

    await expect(repository.create(data)).resolves.toEqual(midia);
    expect(prisma.midia.create.mock.calls).toEqual([
      [{ data, select: selection }],
    ]);
  });

  it('lists midias ordered by miniature and position', async () => {
    prisma.midia.findMany.mockResolvedValue([midia]);

    await expect(repository.findAll()).resolves.toEqual([midia]);
    expect(prisma.midia.findMany.mock.calls).toEqual([
      [
        {
          select: selection,
          orderBy: [
            { miniaturaId: 'asc' },
            { posicao: 'asc' },
            { createdAt: 'asc' },
          ],
        },
      ],
    ]);
  });

  it('finds a midia by id', async () => {
    prisma.midia.findUnique.mockResolvedValue(midia);

    await expect(repository.findById(midia.id)).resolves.toEqual(midia);
    expect(prisma.midia.findUnique.mock.calls).toEqual([
      [{ where: { id: midia.id }, select: selection }],
    ]);
  });

  it('updates only the supplied midia fields', async () => {
    prisma.midia.update.mockResolvedValue(midia);

    await expect(
      repository.update(midia.id, { posicao: 1, alt: null }),
    ).resolves.toEqual(midia);
    expect(prisma.midia.update.mock.calls).toEqual([
      [
        {
          where: { id: midia.id },
          data: { posicao: 1, alt: null },
          select: selection,
        },
      ],
    ]);
  });

  it('deletes a midia by id', async () => {
    prisma.midia.delete.mockResolvedValue(undefined);

    await expect(repository.delete(midia.id)).resolves.toBeUndefined();
    expect(prisma.midia.delete.mock.calls).toEqual([
      [{ where: { id: midia.id } }],
    ]);
  });
});

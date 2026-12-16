import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Mocked } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { MidiaTipo } from '../../generated/prisma/enums.js';
import type { MidiaResponseDto } from './dto/midia-response.dto.js';
import { MidiasRepository } from './midias.repository.js';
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
  url: midia.url,
  storageKey: midia.storageKey,
  alt: midia.alt,
  posicao: midia.posicao,
};

function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError('Erro do Prisma', {
    code,
    clientVersion: '7.10.1',
  });
}

describe('MidiasService', () => {
  let service: MidiasService;
  let repository: Mocked<MidiasRepository>;

  beforeEach(async () => {
    repository = {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MidiasService,
        { provide: MidiasRepository, useValue: repository },
      ],
    }).compile();

    service = module.get<MidiasService>(MidiasService);
  });

  it('creates a midia linked to a miniature', async () => {
    repository.create.mockResolvedValue(midia);

    await expect(service.create(createData)).resolves.toEqual(midia);
    expect(repository.create.mock.calls).toEqual([[createData]]);
  });

  it('maps an invalid miniature on create to BadRequestException', async () => {
    repository.create.mockRejectedValue(prismaError('P2003'));

    await expect(service.create(createData)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('lists midias', async () => {
    repository.findAll.mockResolvedValue([midia]);

    await expect(service.findAll()).resolves.toEqual([midia]);
  });

  it('returns a midia by id', async () => {
    repository.findById.mockResolvedValue(midia);

    await expect(service.findOne(midia.id)).resolves.toEqual(midia);
    expect(repository.findById.mock.calls).toEqual([[midia.id]]);
  });

  it('throws NotFoundException when the midia does not exist', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.findOne(midia.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates midia metadata', async () => {
    const data = { alt: null, posicao: 2 };
    repository.update.mockResolvedValue({ ...midia, ...data });

    await expect(service.update(midia.id, data)).resolves.toEqual({
      ...midia,
      ...data,
    });
    expect(repository.update.mock.calls).toEqual([[midia.id, data]]);
  });

  it('maps an invalid miniature on update to BadRequestException', async () => {
    repository.update.mockRejectedValue(prismaError('P2003'));

    await expect(
      service.update(midia.id, { miniaturaId: midia.miniaturaId }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('maps updating a missing midia to NotFoundException', async () => {
    repository.update.mockRejectedValue(prismaError('P2025'));

    await expect(
      service.update(midia.id, { posicao: 1 }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deletes a midia', async () => {
    repository.delete.mockResolvedValue(undefined);

    await expect(service.remove(midia.id)).resolves.toBeUndefined();
    expect(repository.delete.mock.calls).toEqual([[midia.id]]);
  });

  it('maps deleting a missing midia to NotFoundException', async () => {
    repository.delete.mockRejectedValue(prismaError('P2025'));

    await expect(service.remove(midia.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

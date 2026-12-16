import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateMidiaDto } from './dto/create-midia.dto.js';
import type { UpdateMidiaDto } from './dto/update-midia.dto.js';

const midiaSelection = {
  id: true,
  miniaturaId: true,
  tipo: true,
  url: true,
  storageKey: true,
  alt: true,
  posicao: true,
  createdAt: true,
} satisfies Prisma.MidiaSelect;

type MidiaRecord = Prisma.MidiaGetPayload<{
  select: typeof midiaSelection;
}>;

@Injectable()
export class MidiasRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateMidiaDto): Promise<MidiaRecord> {
    return this.prisma.midia.create({ data, select: midiaSelection });
  }

  findAll(): Promise<MidiaRecord[]> {
    return this.prisma.midia.findMany({
      select: midiaSelection,
      orderBy: [
        { miniaturaId: 'asc' },
        { posicao: 'asc' },
        { createdAt: 'asc' },
      ],
    });
  }

  findById(id: string): Promise<MidiaRecord | null> {
    return this.prisma.midia.findUnique({
      where: { id },
      select: midiaSelection,
    });
  }

  update(id: string, data: UpdateMidiaDto): Promise<MidiaRecord> {
    return this.prisma.midia.update({
      where: { id },
      data,
      select: midiaSelection,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.midia.delete({ where: { id } });
  }
}

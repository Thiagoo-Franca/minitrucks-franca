import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { CreateMiniatureDto } from './dto/create-miniature.dto.js';
import type { UpdateMiniatureDto } from './dto/update-miniature.dto.js';

const miniatureSelection = {
  id: true,
  autorId: true,
  categoryId: true,
  slug: true,
  titulo: true,
  marca: true,
  modelo: true,
  escala: true,
  descricao: true,
  status: true,
  publicadoEm: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.MiniatureSelect;

type MiniatureRecord = Prisma.MiniatureGetPayload<{
  select: typeof miniatureSelection;
}>;

export type CreateMiniatureData = CreateMiniatureDto & {
  slug: string;
  publicadoEm: Date | null;
};

export type UpdateMiniatureData = UpdateMiniatureDto & {
  publicadoEm?: Date | null;
};

@Injectable()
export class MiniaturesRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateMiniatureData): Promise<MiniatureRecord> {
    return this.prisma.miniature.create({ data, select: miniatureSelection });
  }

  findAll(): Promise<MiniatureRecord[]> {
    return this.prisma.miniature.findMany({
      select: miniatureSelection,
      orderBy: { createdAt: 'desc' },
    });
  }

  findById(id: string): Promise<MiniatureRecord | null> {
    return this.prisma.miniature.findUnique({
      where: { id },
      select: miniatureSelection,
    });
  }

  async findSlugs(base: string): Promise<string[]> {
    const miniatures = await this.prisma.miniature.findMany({
      where: {
        OR: [{ slug: base }, { slug: { startsWith: `${base}-` } }],
      },
      select: { slug: true },
    });

    return miniatures.map((miniature) => miniature.slug);
  }

  update(id: string, data: UpdateMiniatureData): Promise<MiniatureRecord> {
    return this.prisma.miniature.update({
      where: { id },
      data,
      select: miniatureSelection,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.miniature.delete({ where: { id } });
  }
}

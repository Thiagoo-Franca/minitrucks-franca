import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateCategoryDto } from './dto/create-category.dto.js';
import type { UpdateCategoryDto } from './dto/update-category.dto.js';

const categorySelection = {
  id: true,
  name: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CategorySelect;

type CategoryRecord = Prisma.CategoryGetPayload<{
  select: typeof categorySelection;
}>;

export type CreateCategoryData = CreateCategoryDto & {
  slug: string;
};

@Injectable()
export class CategoriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateCategoryData): Promise<CategoryRecord> {
    return this.prisma.category.create({ data, select: categorySelection });
  }

  findAll(): Promise<CategoryRecord[]> {
    return this.prisma.category.findMany({
      select: categorySelection,
      orderBy: { name: 'asc' },
    });
  }

  findById(id: string): Promise<CategoryRecord | null> {
    return this.prisma.category.findUnique({
      where: { id },
      select: categorySelection,
    });
  }

  async findSlugs(base: string): Promise<string[]> {
    const categories = await this.prisma.category.findMany({
      where: {
        OR: [{ slug: base }, { slug: { startsWith: `${base}-` } }],
      },
      select: { slug: true },
    });

    return categories.map((category) => category.slug);
  }

  update(id: string, data: UpdateCategoryDto): Promise<CategoryRecord> {
    return this.prisma.category.update({
      where: { id },
      data,
      select: categorySelection,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.category.delete({ where: { id } });
  }
}

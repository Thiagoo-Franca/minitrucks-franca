import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { nextAvailableSlug, slugify } from '../../common/slug.js';
import type { CreateCategoryDto } from './dto/create-category.dto.js';
import {
  toCategoryResponseDto,
  type CategoryResponseDto,
} from './dto/category-response.dto.js';
import type { UpdateCategoryDto } from './dto/update-category.dto.js';
import { CategoriesRepository } from './categories.repository.js';

const MAX_SLUG_GENERATION_ATTEMPTS = 3;
const CATEGORY_SLUG_FALLBACK = 'categoria';

@Injectable()
export class CategoriesService {
  constructor(private readonly categoriesRepository: CategoriesRepository) {}

  async create(data: CreateCategoryDto): Promise<CategoryResponseDto> {
    for (
      let attempt = 0;
      attempt < MAX_SLUG_GENERATION_ATTEMPTS;
      attempt += 1
    ) {
      const slug = await this.generateUniqueSlug(data.name);

      try {
        const category = await this.categoriesRepository.create({
          ...data,
          slug,
        });
        return toCategoryResponseDto(category);
      } catch (error) {
        if (
          attempt < MAX_SLUG_GENERATION_ATTEMPTS - 1 &&
          this.isSlugConflict(error)
        ) {
          continue;
        }

        this.handleWriteError(error);
      }
    }

    throw new ConflictException('Não foi possível gerar um slug único.');
  }

  async findAll(): Promise<CategoryResponseDto[]> {
    const categories = await this.categoriesRepository.findAll();
    return categories.map(toCategoryResponseDto);
  }

  async findOne(id: string): Promise<CategoryResponseDto> {
    const category = await this.categoriesRepository.findById(id);

    if (!category) {
      throw new NotFoundException('Categoria não encontrada.');
    }

    return toCategoryResponseDto(category);
  }

  async update(
    id: string,
    data: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    const current = await this.categoriesRepository.findById(id);

    if (!current) {
      throw new NotFoundException('Categoria não encontrada.');
    }

    try {
      const category = await this.categoriesRepository.update(id, data);
      return toCategoryResponseDto(category);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.categoriesRepository.delete(id);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    const base = slugify(name, CATEGORY_SLUG_FALLBACK);
    const existingSlugs = await this.categoriesRepository.findSlugs(base);
    return nextAvailableSlug(base, existingSlugs);
  }

  private isPrismaError(
    error: unknown,
    code: string,
  ): error is Prisma.PrismaClientKnownRequestError {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === code
    );
  }

  private isSlugConflict(error: unknown): boolean {
    if (!this.isPrismaError(error, 'P2002')) {
      return false;
    }

    const target = error.meta?.target;
    return Array.isArray(target)
      ? target.includes('slug')
      : typeof target === 'string' && target.includes('slug');
  }

  private handleWriteError(error: unknown): never {
    if (this.isPrismaError(error, 'P2002')) {
      throw new ConflictException(
        'Já existe uma categoria com esse nome ou slug.',
      );
    }

    if (this.isPrismaError(error, 'P2025')) {
      throw new NotFoundException('Categoria não encontrada.');
    }

    if (this.isPrismaError(error, 'P2003')) {
      throw new ConflictException(
        'Categoria possui miniaturas vinculadas e não pode ser excluída.',
      );
    }

    throw error;
  }
}

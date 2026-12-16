import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MiniatureStatus, Prisma } from '../../generated/prisma/client.js';
import { nextAvailableSlug, slugify } from '../../common/slug.js';
import {
  toMiniatureResponseDto,
  type MiniatureResponseDto,
} from './dto/miniature-response.dto.js';
import type { CreateMiniatureDto } from './dto/create-miniature.dto.js';
import type { UpdateMiniatureDto } from './dto/update-miniature.dto.js';
import { MiniaturesRepository } from './miniatures.repository.js';

const MAX_SLUG_GENERATION_ATTEMPTS = 3;

@Injectable()
export class MiniaturesService {
  constructor(private readonly miniaturesRepository: MiniaturesRepository) {}

  async create(data: CreateMiniatureDto): Promise<MiniatureResponseDto> {
    for (
      let attempt = 0;
      attempt < MAX_SLUG_GENERATION_ATTEMPTS;
      attempt += 1
    ) {
      const slug = await this.generateUniqueSlug(data.titulo);
      const status = data.status ?? MiniatureStatus.DRAFT;

      try {
        const miniature = await this.miniaturesRepository.create({
          ...data,
          slug,
          status,
          publicadoEm: status === MiniatureStatus.PUBLISHED ? new Date() : null,
        });
        return toMiniatureResponseDto(miniature);
      } catch (error) {
        if (
          attempt < MAX_SLUG_GENERATION_ATTEMPTS - 1 &&
          this.isPrismaError(error, 'P2002')
        ) {
          continue;
        }

        this.handleWriteError(error);
      }
    }

    throw new ConflictException('Não foi possível gerar um slug único.');
  }

  async findAll(): Promise<MiniatureResponseDto[]> {
    const miniatures = await this.miniaturesRepository.findAll();
    return miniatures.map(toMiniatureResponseDto);
  }

  async findOne(id: string): Promise<MiniatureResponseDto> {
    const miniature = await this.miniaturesRepository.findById(id);

    if (!miniature) {
      throw new NotFoundException('Miniatura não encontrada.');
    }

    return toMiniatureResponseDto(miniature);
  }

  async update(
    id: string,
    data: UpdateMiniatureDto,
  ): Promise<MiniatureResponseDto> {
    const current = await this.miniaturesRepository.findById(id);

    if (!current) {
      throw new NotFoundException('Miniatura não encontrada.');
    }

    const publicadoEm =
      data.status === undefined
        ? undefined
        : this.getPublicationDate(data.status, current.publicadoEm);

    try {
      const miniature = await this.miniaturesRepository.update(id, {
        ...data,
        ...(publicadoEm === undefined ? {} : { publicadoEm }),
      });
      return toMiniatureResponseDto(miniature);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.miniaturesRepository.delete(id);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  private async generateUniqueSlug(titulo: string): Promise<string> {
    const base = slugify(titulo, 'miniatura');
    const existingSlugs = await this.miniaturesRepository.findSlugs(base);
    return nextAvailableSlug(base, existingSlugs);
  }

  private getPublicationDate(
    status: MiniatureStatus,
    currentPublicationDate: Date | null,
  ): Date | null {
    if (status === MiniatureStatus.DRAFT) {
      return null;
    }

    if (status === MiniatureStatus.PUBLISHED) {
      return currentPublicationDate ?? new Date();
    }

    return currentPublicationDate;
  }

  private isPrismaError(error: unknown, code: string): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === code
    );
  }

  private handleWriteError(error: unknown): never {
    if (this.isPrismaError(error, 'P2002')) {
      throw new ConflictException('Não foi possível gerar um slug único.');
    }

    if (this.isPrismaError(error, 'P2025')) {
      throw new NotFoundException('Miniatura não encontrada.');
    }

    if (this.isPrismaError(error, 'P2003')) {
      throw new BadRequestException('Autor ou categoria não encontrado.');
    }

    throw error;
  }
}

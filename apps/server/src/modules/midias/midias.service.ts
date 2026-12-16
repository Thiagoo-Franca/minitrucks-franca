import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import type { CreateMidiaDto } from './dto/create-midia.dto.js';
import {
  toMidiaResponseDto,
  type MidiaResponseDto,
} from './dto/midia-response.dto.js';
import type { UpdateMidiaDto } from './dto/update-midia.dto.js';
import { MidiasRepository } from './midias.repository.js';

@Injectable()
export class MidiasService {
  constructor(private readonly midiasRepository: MidiasRepository) {}

  async create(data: CreateMidiaDto): Promise<MidiaResponseDto> {
    try {
      const midia = await this.midiasRepository.create(data);
      return toMidiaResponseDto(midia);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  async findAll(): Promise<MidiaResponseDto[]> {
    const midias = await this.midiasRepository.findAll();
    return midias.map(toMidiaResponseDto);
  }

  async findOne(id: string): Promise<MidiaResponseDto> {
    const midia = await this.midiasRepository.findById(id);

    if (!midia) {
      throw new NotFoundException('Mídia não encontrada.');
    }

    return toMidiaResponseDto(midia);
  }

  async update(id: string, data: UpdateMidiaDto): Promise<MidiaResponseDto> {
    try {
      const midia = await this.midiasRepository.update(id, data);
      return toMidiaResponseDto(midia);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.midiasRepository.delete(id);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  private isPrismaError(error: unknown, code: string): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === code
    );
  }

  private handleWriteError(error: unknown): never {
    if (this.isPrismaError(error, 'P2003')) {
      throw new BadRequestException('Miniatura não encontrada.');
    }

    if (this.isPrismaError(error, 'P2025')) {
      throw new NotFoundException('Mídia não encontrada.');
    }

    throw error;
  }
}

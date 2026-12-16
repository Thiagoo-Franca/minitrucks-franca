import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  createMiniatureSchema,
  type CreateMiniatureDto,
} from './dto/create-miniature.dto.js';
import { miniatureIdSchema } from './dto/miniature-id.dto.js';
import {
  updateMiniatureSchema,
  type UpdateMiniatureDto,
} from './dto/update-miniature.dto.js';
import { MiniaturesService } from './miniatures.service.js';

@Controller('miniatures')
export class MiniaturesController {
  constructor(private readonly miniaturesService: MiniaturesService) {}

  @Post()
  create(@Body({ schema: createMiniatureSchema }) data: CreateMiniatureDto) {
    return this.miniaturesService.create(data);
  }

  @Get()
  findAll() {
    return this.miniaturesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: miniatureIdSchema }) id: string) {
    return this.miniaturesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: miniatureIdSchema }) id: string,
    @Body({ schema: updateMiniatureSchema }) data: UpdateMiniatureDto,
  ) {
    return this.miniaturesService.update(id, data);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', { schema: miniatureIdSchema }) id: string) {
    return this.miniaturesService.remove(id);
  }
}

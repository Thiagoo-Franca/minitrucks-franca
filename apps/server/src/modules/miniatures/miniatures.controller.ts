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
import { Role } from '../../generated/prisma/enums.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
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
  @Roles(Role.ADMIN)
  create(@Body({ schema: createMiniatureSchema }) data: CreateMiniatureDto) {
    return this.miniaturesService.create(data);
  }

  @Get()
  @Public()
  findAll() {
    return this.miniaturesService.findAll();
  }

  @Get(':id')
  @Public()
  findOne(@Param('id', { schema: miniatureIdSchema }) id: string) {
    return this.miniaturesService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(
    @Param('id', { schema: miniatureIdSchema }) id: string,
    @Body({ schema: updateMiniatureSchema }) data: UpdateMiniatureDto,
  ) {
    return this.miniaturesService.update(id, data);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(Role.ADMIN)
  remove(@Param('id', { schema: miniatureIdSchema }) id: string) {
    return this.miniaturesService.remove(id);
  }
}

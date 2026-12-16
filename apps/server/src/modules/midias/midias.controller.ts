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
  createMidiaSchema,
  type CreateMidiaDto,
} from './dto/create-midia.dto.js';
import { midiaIdSchema } from './dto/midia-id.dto.js';
import {
  updateMidiaSchema,
  type UpdateMidiaDto,
} from './dto/update-midia.dto.js';
import { MidiasService } from './midias.service.js';

@Controller('midias')
export class MidiasController {
  constructor(private readonly midiasService: MidiasService) {}

  @Post()
  create(@Body({ schema: createMidiaSchema }) data: CreateMidiaDto) {
    return this.midiasService.create(data);
  }

  @Get()
  findAll() {
    return this.midiasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: midiaIdSchema }) id: string) {
    return this.midiasService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: midiaIdSchema }) id: string,
    @Body({ schema: updateMidiaSchema }) data: UpdateMidiaDto,
  ) {
    return this.midiasService.update(id, data);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', { schema: midiaIdSchema }) id: string) {
    return this.midiasService.remove(id);
  }
}

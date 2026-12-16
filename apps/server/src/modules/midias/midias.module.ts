import { Module } from '@nestjs/common';
import { MidiasController } from './midias.controller.js';
import { MidiasRepository } from './midias.repository.js';
import { MidiasService } from './midias.service.js';

@Module({
  controllers: [MidiasController],
  providers: [MidiasService, MidiasRepository],
})
export class MidiasModule {}

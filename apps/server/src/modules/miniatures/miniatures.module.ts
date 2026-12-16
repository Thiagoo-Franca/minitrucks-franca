import { Module } from '@nestjs/common';
import { MiniaturesController } from './miniatures.controller.js';
import { MiniaturesRepository } from './miniatures.repository.js';
import { MiniaturesService } from './miniatures.service.js';

@Module({
  controllers: [MiniaturesController],
  providers: [MiniaturesService, MiniaturesRepository],
})
export class MiniaturesModule {}

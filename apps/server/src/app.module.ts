import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { MiniaturesModule } from './modules/miniatures/miniatures.module.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { MidiasModule } from './modules/midias/midias.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    UsersModule,
    MiniaturesModule,
    CategoriesModule,
    MidiasModule,
  ],
})
export class AppModule {}

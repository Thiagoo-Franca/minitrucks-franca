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
import { Roles } from '../auth/decorators/roles.decorator.js';
import { SelfOrAdmin } from '../auth/decorators/self-or-admin.decorator.js';
import { UsersService } from './users.service.js';
import { createUserSchema, type CreateUserDto } from './dto/create-user.dto.js';
import { updateUserSchema, type UpdateUserDto } from './dto/update-user.dto.js';
import { userIdSchema } from './dto/user-id.dto.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(Role.ADMIN)
  create(@Body({ schema: createUserSchema }) data: CreateUserDto) {
    return this.usersService.create(data);
  }

  @Get()
  @Roles(Role.ADMIN)
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @SelfOrAdmin()
  findOne(@Param('id', { schema: userIdSchema }) id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @SelfOrAdmin()
  update(
    @Param('id', { schema: userIdSchema }) id: string,
    @Body({ schema: updateUserSchema }) data: UpdateUserDto,
  ) {
    return this.usersService.update(id, data);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @SelfOrAdmin()
  remove(@Param('id', { schema: userIdSchema }) id: string) {
    return this.usersService.remove(id);
  }
}

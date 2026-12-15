import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { PasswordService } from './password.service.js';
import { UsersRepository } from './users.repository.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';
import {
  toUserResponseDto,
  type UserResponseDto,
} from './dto/user-response.dto.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordService: PasswordService,
  ) {}

  async create(data: CreateUserDto): Promise<UserResponseDto> {
    const password = await this.passwordService.hash(data.password);

    try {
      const user = await this.usersRepository.create({ ...data, password });
      return toUserResponseDto(user);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.findAll();
    return users.map(toUserResponseDto);
  }

  async findOne(id: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);

    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return toUserResponseDto(user);
  }

  async update(id: string, data: UpdateUserDto): Promise<UserResponseDto> {
    const { password, ...changes } = data;
    const passwordHash =
      password === undefined
        ? undefined
        : await this.passwordService.hash(password);

    try {
      const user = await this.usersRepository.update(id, {
        ...changes,
        ...(passwordHash === undefined ? {} : { password: passwordHash }),
      });
      return toUserResponseDto(user);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.usersRepository.delete(id);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  private handleWriteError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('E-mail já cadastrado.');
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('Usuário não encontrado.');
      }

      if (error.code === 'P2003') {
        throw new ConflictException(
          'Não é possível excluir um usuário com miniaturas vinculadas.',
        );
      }
    }

    throw error;
  }
}

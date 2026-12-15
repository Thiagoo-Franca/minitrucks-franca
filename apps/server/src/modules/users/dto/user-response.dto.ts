import type { User } from '../../../generated/prisma/client.js';

export type UserResponseDto = Pick<
  User,
  'id' | 'nome' | 'email' | 'role' | 'createdAt' | 'updatedAt'
>;

export function toUserResponseDto(user: UserResponseDto): UserResponseDto {
  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

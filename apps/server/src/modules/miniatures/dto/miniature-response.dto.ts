import type { Miniature } from '../../../generated/prisma/client.js';

export type MiniatureResponseDto = Pick<
  Miniature,
  | 'id'
  | 'autorId'
  | 'categoryId'
  | 'slug'
  | 'titulo'
  | 'marca'
  | 'modelo'
  | 'escala'
  | 'descricao'
  | 'status'
  | 'publicadoEm'
  | 'createdAt'
  | 'updatedAt'
>;

export function toMiniatureResponseDto(
  miniature: MiniatureResponseDto,
): MiniatureResponseDto {
  return {
    id: miniature.id,
    autorId: miniature.autorId,
    categoryId: miniature.categoryId,
    slug: miniature.slug,
    titulo: miniature.titulo,
    marca: miniature.marca,
    modelo: miniature.modelo,
    escala: miniature.escala,
    descricao: miniature.descricao,
    status: miniature.status,
    publicadoEm: miniature.publicadoEm,
    createdAt: miniature.createdAt,
    updatedAt: miniature.updatedAt,
  };
}

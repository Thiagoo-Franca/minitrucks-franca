import type { Midia } from '../../../generated/prisma/client.js';

export type MidiaResponseDto = Pick<
  Midia,
  | 'id'
  | 'miniaturaId'
  | 'tipo'
  | 'url'
  | 'storageKey'
  | 'alt'
  | 'posicao'
  | 'createdAt'
>;

export function toMidiaResponseDto(midia: MidiaResponseDto): MidiaResponseDto {
  return {
    id: midia.id,
    miniaturaId: midia.miniaturaId,
    tipo: midia.tipo,
    url: midia.url,
    storageKey: midia.storageKey,
    alt: midia.alt,
    posicao: midia.posicao,
    createdAt: midia.createdAt,
  };
}

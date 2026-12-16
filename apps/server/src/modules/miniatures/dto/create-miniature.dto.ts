import { z } from 'zod';
import { MiniatureStatus } from '../../../generated/prisma/enums.js';

const requiredText = z.string().trim().min(1).max(255);

export const createMiniatureSchema = z.object({
  autorId: z.uuid(),
  categoryId: z.uuid(),
  titulo: requiredText,
  marca: requiredText,
  modelo: requiredText,
  escala: z.number().int().positive().max(32767),
  descricao: z.string().trim().min(1),
  status: z.enum(MiniatureStatus).optional(),
});

export type CreateMiniatureDto = z.infer<typeof createMiniatureSchema>;

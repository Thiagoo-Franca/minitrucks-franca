import { z } from 'zod';
import { createMiniatureSchema } from './create-miniature.dto.js';

export const updateMiniatureSchema = createMiniatureSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualização.',
  });

export type UpdateMiniatureDto = z.infer<typeof updateMiniatureSchema>;

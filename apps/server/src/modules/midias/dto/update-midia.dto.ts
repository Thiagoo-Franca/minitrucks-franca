import { z } from 'zod';
import { createMidiaSchema } from './create-midia.dto.js';

export const updateMidiaSchema = createMidiaSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualização.',
  });

export type UpdateMidiaDto = z.infer<typeof updateMidiaSchema>;

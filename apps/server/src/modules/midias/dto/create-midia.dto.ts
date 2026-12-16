import { z } from 'zod';
import { MidiaTipo } from '../../../generated/prisma/enums.js';

export const createMidiaSchema = z.object({
  miniaturaId: z.uuid(),
  tipo: z.enum(MidiaTipo),
  url: z
    .string()
    .trim()
    .max(2048)
    .pipe(z.url({ protocol: /^https?$/ })),
  storageKey: z.string().trim().min(1).max(255),
  alt: z.string().trim().min(1).max(255).nullish(),
  posicao: z.number().int().nonnegative().max(2_147_483_647),
});

export type CreateMidiaDto = z.infer<typeof createMidiaSchema>;

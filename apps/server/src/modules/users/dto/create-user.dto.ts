import { z } from 'zod';
import { Role } from '../../../generated/prisma/enums.js';

const passwordSchema = z
  .string()
  .min(8)
  .max(72)
  .refine((password) => new TextEncoder().encode(password).byteLength <= 72, {
    message: 'A senha deve ter no máximo 72 bytes.',
  });

export const createUserSchema = z.object({
  nome: z.string().trim().min(1).max(255),
  email: z.string().trim().toLowerCase().max(255).pipe(z.email()),
  password: passwordSchema,
  role: z.enum(Role).optional(),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;

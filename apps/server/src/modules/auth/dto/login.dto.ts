import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(255).pipe(z.email()),
  password: z.string().min(1).max(72),
});

export type LoginDto = z.infer<typeof loginSchema>;

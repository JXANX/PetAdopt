import { z } from 'zod';
import { SPECIES } from './models/Pet';

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().transform((v) => v || null);

export const idParam = z.object({ id: z.coerce.number().int().positive() });

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Escribe tu usuario.'),
  password: z.string().min(1, 'Escribe tu contraseña.'),
});

export const profileSchema = z.object({
  email: z.string().trim().email('Revisa el correo.'),
  phone: optionalText(30),
});

// Zod descarta las claves que no están aquí: nadie puede registrarse con role=admin.
export const registerSchema = profileSchema.extend({
  username: z
    .string()
    .trim()
    .regex(/^[\w.-]{3,40}$/, 'El usuario lleva de 3 a 40 letras, números, puntos o guiones.'),
  password: z.string().min(8, 'La contraseña necesita al menos 8 caracteres.').max(72),
});

export const petSchema = z.object({
  name: z.string().trim().min(1, 'Falta el nombre.').max(60),
  species: z.enum(SPECIES),
  breed: optionalText(60),
  age: z.coerce.number().int().min(0).max(40),
  description: optionalText(1000),
});

export const petFiltersSchema = z.object({
  species: z.enum(SPECIES).optional(),
  status: z.enum(['available', 'pending', 'adopted']).optional(),
});

export const adoptionSchema = z.object({
  petId: z.number().int().positive(),
  message: z.string().trim().min(20, 'Cuéntanos un poco más: mínimo 20 caracteres.').max(1000),
});

export const decisionSchema = z.object({ status: z.enum(['approved', 'rejected']) });

export type RegisterInput = z.output<typeof registerSchema>;
export type ProfileInput = z.output<typeof profileSchema>;
export type PetInput = z.output<typeof petSchema>;

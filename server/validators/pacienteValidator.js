import { z } from 'zod';

export const nombreSchema = z
    .string({ required_error: 'El nombre es requerido' })
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede tener más de 100 caracteres')
    .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, 'El nombre no puede contener números');

export const dniSchema = z
    .string({ required_error: 'El DNI es requerido' })
    .regex(/^\d{7,8}$/, 'El DNI debe contener entre 7 y 8 dígitos numéricos');

export const fechaNacimientoSchema = z
    .string({ required_error: 'La fecha de nacimiento es requerida' })
    .date('La fecha de nacimiento debe tener formato YYYY-MM-DD (ej: 1995-04-12)')
    .refine(fecha => new Date(fecha) < new Date(), {
        message: 'La fecha de nacimiento no puede ser futura'
    });
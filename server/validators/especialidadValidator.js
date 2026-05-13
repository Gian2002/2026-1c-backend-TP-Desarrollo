import { z } from 'zod';

export const nombreEspecialidadSchema = z
    .string({ required_error: 'El nombre es requerido' })
    .min(1, 'El nombre no puede estar vacío')
    .max(100, 'El nombre no puede superar los 100 caracteres');

export const duracionEspecialidadSchema = z
    .number({ required_error: 'La duración es requerida', invalid_type_error: 'La duración debe ser un número' })
    .int('La duración debe ser un número entero')
    .min(1, 'La duración debe ser mayor a 0 minutos')
    .max(120, 'La duración no puede superar los 120 minutos');

export const costoSchema = z
    .number({ required_error: 'El costo es requerido', invalid_type_error: 'El costo debe ser un número' })
    .min(1, 'El costo debe ser mayor a 0');
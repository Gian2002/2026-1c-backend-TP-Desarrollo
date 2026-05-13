import { z } from 'zod';

export const duracionSchema = z
    .number({ required_error: 'La duración es requerida', invalid_type_error: 'La duración debe ser un número' })
    .int('La duración debe ser un número entero')
    .min(1, 'La duración debe ser mayor a 0 minutos')
    .max(120, 'La duración no puede superar los 120 minutos');
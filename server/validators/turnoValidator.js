import { z } from 'zod';

export const fechaHoraSchema = z
    .string({ required_error: 'La fecha y hora es requerida' })
    .datetime({ message: 'La fecha y hora debe tener formato ISO 8601         (ej: 2026-04-01T14:00:00.000Z)' });
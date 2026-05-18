import { z } from 'zod';

export const fechaHoraSchema = z.union([
    z.string({ required_error: 'La fecha y hora es requerida' })
        .datetime({ message: 'La fecha y hora debe tener formato ISO 8601 (ej: 2026-04-01T14:00:00.000Z)' }),
    z.date({ invalid_type_error: 'La fecha y hora debe ser un Date o un string ISO 8601' })
]);
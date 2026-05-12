import { z } from 'zod';

export const matriculaSchema = z
    .string({ required_error: 'La matrícula es requerida' })
    .regex(/^\d+$/, 'La matrícula solo puede contener números')
    .max(5, 'La matrícula no puede tener más de 5 dígitos');

export const nombreSchema = z
    .string({ required_error: 'El nombre es requerido' })
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede tener más de 100 caracteres')
    .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, 'El nombre no puede contener números');

export const disponibilidadSchema = z.object({
    diaSemana: z.number({ required_error: 'El día de la semana es requerido' })
        .int('El día de la semana debe ser un número entero')
        .min(0, 'El día de la semana debe estar entre 0 (domingo) y 6 (sábado)')
        .max(6, 'El día de la semana debe estar entre 0 (domingo) y 6 (sábado)'),
    horaDesde: z.string({ required_error: 'La hora de inicio es requerida' })
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'La hora de inicio debe tener formato HH:MM'),
    horaHasta: z.string({ required_error: 'La hora de fin es requerida' })
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'La hora de fin debe tener formato HH:MM'),
}).refine(d => d.horaDesde < d.horaHasta, {
    message: 'La hora de inicio debe ser anterior a la hora de fin'
});

export const disponibilidadesSchema = z.array(disponibilidadSchema)
    .min(1, 'Debe enviar al menos una disponibilidad');
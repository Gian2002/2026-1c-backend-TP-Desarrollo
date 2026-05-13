import { z } from 'zod';
import { NivelCobertura } from '../domain/enums/Enums.js';

export const nombrePlanSchema = z
    .string({ required_error: 'El nombre es requerido' })
    .min(1, 'El nombre no puede estar vacío')
    .max(100, 'El nombre no puede superar los 100 caracteres');

export const nivelCoberturaSchema = z
    .string({ required_error: 'El nivel de cobertura es requerido' })
    .refine((nivel) => Object.values(NivelCobertura).includes(nivel), {
        message: `Nivel de cobertura inválido. Valores válidos: ${Object.values(NivelCobertura).join(', ')}`
    });

export const porcentajeCoberturaSchema = z
    .number({ invalid_type_error: 'El porcentaje de cobertura debe ser un número' })
    .gt(0, 'El porcentaje de cobertura debe ser mayor a 0')
    .lt(100, 'El porcentaje de cobertura debe ser menor a 100');

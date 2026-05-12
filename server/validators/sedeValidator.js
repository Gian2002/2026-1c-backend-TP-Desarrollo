import { z } from 'zod';

export const nombreSedeSchema = z
    .string({ required_error: 'El nombre es requerido' })
    .min(1, 'El nombre no puede estar vacío')
    .max(100, 'El nombre no puede superar los 100 caracteres');

export const direccionSedeSchema = z
    .string({ required_error: 'La dirección es requerida' })
    .min(1, 'La dirección no puede estar vacía')
    .max(100, 'La dirección no puede superar los 100 caracteres');
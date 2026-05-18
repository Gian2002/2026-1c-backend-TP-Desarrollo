import {
    coberturaEspecialidadDTO,
    coberturaPracticaDTO
} from './coberturaDTO.js';

export function planEmbebidoDTO(plan) {
    if (!plan) return null;

    return {
        id: plan.id,
        nombre: plan.nombre
    };
}

export function planDTO(plan) {
    if (!plan) return null;

    return {
        id: plan.id,
        nombre: plan.nombre,

        coberturasEspecialidad:
            plan.coberturasEspecialidad.map(
                coberturaEspecialidadDTO
            ),

        coberturasPractica:
            plan.coberturasPractica.map(
                coberturaPracticaDTO
            )
    };
}
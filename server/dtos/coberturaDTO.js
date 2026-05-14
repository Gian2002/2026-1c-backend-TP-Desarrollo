import { especialidadEmbebidaDTO }
    from './especialidadDTO.js';

import { practicaEmbebidaDTO }
    from './practicaDTO.js';

export function coberturaEspecialidadDTO(
    cobertura
) {
    return {
        especialidad:
            especialidadEmbebidaDTO(
                cobertura.especialidad
            ),

        nivel: cobertura.nivel,

        porcentajeCobertura:
            cobertura.porcentajeCobertura
    };
}

export function coberturaPracticaDTO(
    cobertura
) {
    return {
        practica:
            practicaEmbebidaDTO(
                cobertura.practica
            ),

        nivel: cobertura.nivel,

        porcentajeCobertura:
            cobertura.porcentajeCobertura
    };
}
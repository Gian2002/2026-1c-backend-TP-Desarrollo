import { sedeEmbebidaDTO } from './sedeDTO.js';
import { especialidadEmbebidaDTO } from './especialidadDTO.js';
import { practicaEmbebidaDTO } from './practicaDTO.js';
import { DiaSemana } from '../domain/enums/Enums.js';

export function disponibilidadDTO(
    disponibilidad
) {
    if (!disponibilidad) return null;

    return {
        id: disponibilidad._id?.toString() ?? disponibilidad.id ?? null,

        diaSemana:
            Object.keys(DiaSemana).find(dia => DiaSemana[dia] === disponibilidad.diaSemana),

        horaDesde:
            disponibilidad.horaDesde,

        horaHasta:
            disponibilidad.horaHasta,

        sede:
            sedeEmbebidaDTO(
                disponibilidad.sede
            ),

        especialidad:
            especialidadEmbebidaDTO(
                disponibilidad.especialidad
            ),

        practica:
            practicaEmbebidaDTO(
                disponibilidad.practica
            )
    };
}
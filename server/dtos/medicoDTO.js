import { usuarioDTO } from './usuarioDTO.js';
import { especialidadEmbebidaDTO } from './especialidadDTO.js';
import { practicaEmbebidaDTO } from './practicaDTO.js';
import { sedeEmbebidaDTO } from './sedeDTO.js';
import { disponibilidadDTO } from './disponibilidadDTO.js';

export function medicoEmbebidoDTO(
    medico
) {
    if (!medico) return null;

    return {
        id: medico.id,
        nombre: medico.nombre,
        matricula: medico.matricula
    };
}

export function medicoDTO(
    medico
) {
    if (!medico) return null;

    return {
        id: medico.id,

        nombre:
            medico.nombre,

        matricula:
            medico.matricula,

        usuario:
            usuarioDTO(
                medico.usuario
            ),

        especialidades:
            medico.especialidades.map(
                especialidadEmbebidaDTO
            ),

        practicas:
            medico.practicas.map(
                practicaEmbebidaDTO
            ),

        sedes:
            medico.sedes.map(
                sedeEmbebidaDTO
            ),

        disponibilidades:
            medico.disponibilidades.map(
                disponibilidadDTO
            )
    };
}
import { medicoEmbebidoDTO } from './medicoDTO.js';
import { pacienteResumenDTO } from './pacienteDTO.js';
import { practicaEmbebidaDTO } from './practicaDTO.js';
import { especialidadEmbebidaDTO } from './especialidadDTO.js';
import { sedeEmbebidaDTO } from './sedeDTO.js';
import { usuarioDTO } from './usuarioDTO.js';

export function cambioEstadoTurnoDTO(
    cambioEstado
) {
    if (!cambioEstado) return null;

    return {
        fechaHoraIngreso:
            cambioEstado.fechaHoraIngreso,

        estado:
            cambioEstado.estado,

        usuario:
            usuarioDTO(
                cambioEstado.usuario
            ),

        motivo:
            cambioEstado.motivo
    };
}

export function turnoResumenDTO(turno) {
    if (!turno) return null;

    return {
        id: turno.id ?? turno._id?.toString(),

        fechaHora:
            turno.fechaHora,

        estado:
            turno.estado,

        medico: {
            id:
                turno.medico?.id ??
                turno.medico?._id?.toString(),

            nombre:
                turno.medico?.nombre
        },

        paciente: {
            id:
                turno.paciente?.id ??
                turno.paciente?._id?.toString(),

            nombre:
                turno.paciente?.nombre
        },

        especialidad:
            turno.especialidad?.nombre,

        practica:
            turno.practica?.nombre,

        sede:
            turno.sede?.nombre,

        costo:
            turno.costo
    };
}

export function turnoDTO(turno) {
    if (!turno) return null;

    return {
        id: turno.id,

        fechaHora:
            turno.fechaHora,

        estado:
            turno.estado,

        medico:
            medicoEmbebidoDTO(
                turno.medico
            ),

        paciente:
            pacienteResumenDTO(
                turno.paciente
            ),

        practica:
            practicaEmbebidaDTO(
                turno.practica
            ),

        especialidad:
            especialidadEmbebidaDTO(
                turno.especialidad
            ),

        sede:
            sedeEmbebidaDTO(
                turno.sede
            ),

        historialEstados:
            turno.historialEstados.map(
                cambioEstadoTurnoDTO
            ),

        costo:
            turno.costo
    };
}
import { obraSocialEmbebidaDTO } from './obraSocialDTO.js';
import { planEmbebidoDTO } from './planDTO.js';
import { usuarioDTO } from './usuarioDTO.js';

export function pacienteResumenDTO(paciente) {
     if (!paciente) return null;
    return {
        id: paciente.id ?? paciente._id?.toString(),
        nombre: paciente.nombre,
        dni: paciente.dni,
        fechaNacimiento: paciente.fechaNacimiento,
        usuario: usuarioDTO(
            paciente.usuario
        ),
        obraSocial: obraSocialEmbebidaDTO(
            paciente.obraSocial
        ),
        plan: planEmbebidoDTO(
            paciente.plan
        )
    };
}

    export function pacienteDTO(paciente) {
    return {
        id: paciente.id ?? paciente._id?.toString(),
        nombre: paciente.nombre,
        dni: paciente.dni,
        fechaNacimiento: paciente.fechaNacimiento,

        usuario: usuarioDTO(paciente.usuario),

        obraSocial: obraSocialEmbebidaDTO(
            paciente.obraSocial
        ),

        plan: planEmbebidoDTO(
            paciente.plan
        )
    };
}


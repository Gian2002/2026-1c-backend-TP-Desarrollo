import { obraSocialEmbebidaDTO } from './obraSocialDTO.js';
import { planEmbebidoDTO } from './planDTO.js';
import { usuarioDTO } from './usuarioDTO.js';

// La fecha de nacimiento se expone como fecha simple YYYY-MM-DD (sin hora).
// Mongo la persiste como Date (medianoche UTC), por eso la recortamos del ISO en UTC.
function fechaNacimientoSolo(fecha) {
    if (!fecha) return fecha ?? null;
    const d = fecha instanceof Date ? fecha : new Date(fecha);
    return isNaN(d.getTime()) ? fecha : d.toISOString().slice(0, 10);
}

export function pacienteResumenDTO(paciente) {
     if (!paciente) return null;
    return {
        id: paciente.id ?? paciente._id?.toString(),
        nombre: paciente.nombre,
        dni: paciente.dni,
        fechaNacimiento: fechaNacimientoSolo(paciente.fechaNacimiento),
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
        fechaNacimiento: fechaNacimientoSolo(paciente.fechaNacimiento),

        usuario: usuarioDTO(paciente.usuario),

        obraSocial: obraSocialEmbebidaDTO(
            paciente.obraSocial
        ),

        plan: planEmbebidoDTO(
            paciente.plan
        )
    };
}


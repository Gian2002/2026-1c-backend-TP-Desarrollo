import { usuarioDTO } from './usuarioDTO.js';

export function notificacionDTO(
    notificacion
) {
    if (!notificacion) return null;

    return {
        id:
            notificacion.id ??
            notificacion._id?.toString(),

        mensaje:
            notificacion.mensaje,

        fechaHoraCreacion:
            notificacion.fechaHoraCreacion,

        fechaHoraLeida:
            notificacion.fechaHoraLeida,

        leida:
            notificacion.leida,

        diaVisible:
            notificacion.diaVisible,

        turnoId:
            notificacion.turnoId,

        destinatario:
            usuarioDTO(
                notificacion.destinatario
            ),

        remitente:
            usuarioDTO(
                notificacion.remitente
            )
    };
}
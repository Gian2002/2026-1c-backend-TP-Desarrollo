import AppError from './appErrors.js';

class TurnoError extends AppError {
  constructor(status, message) {
    super(status, message);
  }
}

class ErrorTurnoNoEncontrado extends TurnoError {
  constructor(id) {
    super(404, `Turno con id ${id} no encontrado`);
  }
}

class ErrorTurnoYaExiste extends TurnoError {
  constructor(fechaHora) {
    super(409, `Ya existe un turno para la fecha  ${fechaHora}`);
  }
}

class ErrorTurnoCamposFaltantes extends TurnoError {
  constructor(payload) {
    const fields = ['medico', 'paciente', 'fechaHora', 'practica', 'sede', 'costo']
      .filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

class ErrorFechaHoraInvalida extends TurnoError {
    constructor(issues) {
        const mensaje = issues.map(i => i.message).join(', ');
        super(400, mensaje);
    }
}

class ErrorTurnoCancelacionInvalida extends TurnoError {
    constructor(){
        super(422, `No se puede cancelar el turno con menos de una hora de anticipación`);
    }
}

class ErrorTurnoSinDisponibilidad extends TurnoError {
    constructor(fechaHora) {
        super(422, `El médico no tiene disponibilidad el ${fechaHora}`);
    }
}

class ErrorTurnoEstadoInvalido extends TurnoError {
    constructor(estadoActual, estadoNuevo) {
        super(
            422,
            `No se puede pasar de ${estadoActual} a ${estadoNuevo}`
        );
    }
}

class ErrorTurnoYaCancelado extends TurnoError {
    constructor() {
        super(422, 'El turno ya se encuentra cancelado');
    }
}

class ErrorTurnoYaRealizado extends TurnoError {
    constructor() {
        super(422, 'El turno ya fue realizado');
    }
}

class ErrorTurnoFueraDeHorario extends TurnoError {
    constructor() {
        super(
            422,
            'No se puede marcar un turno como realizado antes de la fecha, ni 48hs pasado el turno'
        );
    }
  }

class ErrorTurnoBusquedaPacienteRequerido extends TurnoError {
    constructor() {
        super(400, 'El parámetro pacienteId es obligatorio para buscar turnos disponibles');
    }
}

class ErrorTurnoBusquedaRangoFechasInvalido extends TurnoError {
    constructor(fechaDesde, fechaHasta) {
        super(400, `Rango de fechas inválido: desde ${fechaDesde} hasta ${fechaHasta}`);
    }
}

class ErrorTurnoBusquedaOrdenInvalido extends TurnoError {
    constructor(ordenarPor, direccion) {
        super(400, `Parámetros de orden inválidos: ordenarPor=${ordenarPor}, direccion=${direccion}. ordenarPor debe ser 'fecha' o 'costo'; direccion debe ser 'asc' o 'desc'.`);
    }
}

class ErrorTurnoBusquedaPaginacionInvalida extends TurnoError {
    constructor(page, pageSize) {
        super(400, `Parámetros de paginación inválidos: page=${page}, pageSize=${pageSize}. page debe ser un entero >= 1; pageSize debe ser un entero entre 1 y 100.`);
    }
}

class ErrorReservaServicioRequerido extends TurnoError {
    constructor() {
        super(400, 'Debe indicarse especialidadId o practicaId para reservar el turno');
    }
}

class ErrorReservaServiciosAmbiguos extends TurnoError {
    constructor() {
        super(400, 'No se pueden indicar especialidadId y practicaId a la vez');
    }
}

class ErrorReservaSlotNoDisponible extends TurnoError {
    constructor(fechaHora) {
        super(409, `El slot solicitado (${fechaHora}) no está disponible para el médico/servicio indicados`);
    }
}

class ErrorTurnoAutorRequerido extends TurnoError {
    constructor() {
        super(400, 'El parámetro usuarioId es obligatorio para identificar quién realiza la acción sobre el turno');
    }
}

class ErrorTurnoAutorNoAutorizado extends TurnoError {
    constructor() {
        super(403, 'El usuarioId indicado no corresponde al paciente ni al médico del turno');
    }
}

class ErrorTurnoActorNoEsMedico extends TurnoError {
    constructor() {
        super(403, 'Esta acción solo puede ser realizada por el médico del turno');
    }
}

class ErrorTurnoEstadoNoMutableDirectamente extends TurnoError {
    constructor() {
        super(400, 'No se puede modificar el estado por este endpoint. Usá /aceptar, /cancelar, /reprogramar o /realizar');
    }
}

class ErrorTurnoFiltroEstadoInvalido extends TurnoError {
    constructor(valor, validos) {
        super(400, `Filtro de estado inválido: "${valor}". Valores aceptados: ${validos.join(', ')}`);
    }
}

class ErrorSinPermiso extends TurnoError {
    constructor() {
        super(403, 'No tenés permiso para realizar esta acción sobre este turno');
    }
}

export {
  TurnoError,
  ErrorTurnoNoEncontrado,
  ErrorTurnoYaExiste,
  ErrorTurnoCamposFaltantes,
  ErrorTurnoCancelacionInvalida,
  ErrorTurnoSinDisponibilidad,
  ErrorTurnoEstadoInvalido,
  ErrorTurnoYaCancelado,
  ErrorTurnoYaRealizado,
  ErrorTurnoFueraDeHorario,
  ErrorTurnoBusquedaPacienteRequerido,
  ErrorTurnoBusquedaRangoFechasInvalido,
  ErrorTurnoBusquedaOrdenInvalido,
  ErrorTurnoBusquedaPaginacionInvalida,
  ErrorReservaServicioRequerido,
  ErrorReservaServiciosAmbiguos,
  ErrorReservaSlotNoDisponible,
  ErrorTurnoAutorRequerido,
  ErrorTurnoAutorNoAutorizado,
  ErrorTurnoActorNoEsMedico,
  ErrorTurnoEstadoNoMutableDirectamente,
  ErrorTurnoFiltroEstadoInvalido,
  ErrorFechaHoraInvalida,
  ErrorSinPermiso
};
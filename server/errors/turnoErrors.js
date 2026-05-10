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

export {
  TurnoError,
  ErrorTurnoNoEncontrado,
  ErrorTurnoYaExiste,
  ErrorTurnoCamposFaltantes,
  ErrorTurnoCancelacionInvalida,
  ErrorTurnoSinDisponibilidad
};
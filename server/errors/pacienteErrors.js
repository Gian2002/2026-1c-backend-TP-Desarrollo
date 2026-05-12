import AppError from './appErrors.js';

class PacienteError extends AppError {
  constructor(status, message) {
    super(status, message);
  }
}

class ErrorPacienteNoEncontrado extends PacienteError {
  constructor(id) {
    super(404, `Paciente con código ${id} no encontrado`);
  }
}

class ErrorPacienteYaExiste extends PacienteError {
  constructor(code) {
    super(409, `Ya existe un paciente con dni ${code}`);
  }
}

class ErrorPacienteCamposFaltantes extends PacienteError {
  constructor(payload) {
    const fields = ['nombre', 'dni', 'fechaNacimiento'].filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

class ErrorPacienteInvalido extends PacienteError {
    constructor(issues) {
        const mensaje = issues.map(i => i.message).join(', ');
        super(400, mensaje);
    }
}

export {
  PacienteError,
  ErrorPacienteNoEncontrado,
  ErrorPacienteYaExiste,
  ErrorPacienteCamposFaltantes,
  ErrorPacienteInvalido
};
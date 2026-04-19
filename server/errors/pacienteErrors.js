class UserError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.name = this.constructor.name;
  }
}

class ErrorPacienteNoEncontrado extends UserError {
  constructor(id) {
    super(404, `Paciente con código ${id} no encontrado`);
  }
}

class ErrorPacienteYaExiste extends UserError {
  constructor(code) {
    super(409, `Ya existe un paciente con dni ${code}`);
  }
}

class ErrorPacienteCamposFaltantes extends UserError {
  constructor(payload) {
    const fields = ['nombre', 'dni', 'fechaNacimiento'].filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

module.exports = {
  UserError,
  ErrorPacienteNoEncontrado,
  ErrorPacienteYaExiste,
  ErrorPacienteCamposFaltantes
};
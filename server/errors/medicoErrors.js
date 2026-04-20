const AppError = require("./appErrors");

class MedicoError extends AppError {
  constructor(status, message) {
    super(status, message);
  }
}

class ErrorMedicoNoEncontrado extends MedicoError {
  constructor(id) {
    super(404, `Medico con código ${id} no encontrado`);
  }
}

class ErrorMedicoYaExiste extends MedicoError {
  constructor(code) {
    super(409, `Ya existe un medico con matricula ${code}`);
  }
}

class ErrorMedicoCamposFaltantes extends MedicoError {
  constructor(payload) {
    const fields = ['nombre', 'matricula'].filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

module.exports = {
  MedicoError,
  ErrorMedicoNoEncontrado,
  ErrorMedicoYaExiste,
  ErrorMedicoCamposFaltantes
};
import AppError from './appErrors.js';

class ObraSocialError extends AppError {
  constructor(status, message) {
    super(status, message);
  }
}

class ErrorObraSocialNoEncontrado extends ObraSocialError {
  constructor(id) {
    super(404, `Obra Social con código ${id} no encontrado`);
  }
}

class ErrorObraSocialYaExiste extends ObraSocialError {
  constructor(nombre) {
    super(409, `Ya existe una Obra Social con ese nombre`);
  }
}

class ErrorObraSocialCamposFaltantes extends ObraSocialError {
  constructor(payload) {
    const fields = ['nombre','planes'].filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

class ErrorObraSocialInvalida extends ObraSocialError {
  constructor(issues) {
    const mensaje = issues.map(i => i.message).join(', ');
    super(400, mensaje);
  }
}

export {
  ObraSocialError,
  ErrorObraSocialNoEncontrado,
  ErrorObraSocialYaExiste,
  ErrorObraSocialCamposFaltantes,
  ErrorObraSocialInvalida
};
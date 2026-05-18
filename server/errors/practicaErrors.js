import AppError from './appErrors.js';

class PracticaErrors extends AppError {
  constructor(status, message) {
    super(status, message);
  }
}

class ErrorPracticaNoEncontrada extends PracticaErrors {
  constructor(id) {
    super(404, `Practica con id ${id} no encontrada`);
  }
}

class ErrorPracticaNoEncontradaCodigo extends PracticaErrors {
  constructor(codigo) {
    super(404, `Practica con codigo: ${codigo} no encontrada`);
 }
}

class ErrorPracticaYaExiste extends PracticaErrors {
  constructor(code) {
    super(409, `Ya existe una practica con codigo ${code}`);
  }
}

class ErrorPracticaInvalida extends PracticaErrors {
    constructor(issues) {
        const mensaje = issues.map(i => i.message).join(', ');
        super(400, mensaje);
    }
}

class ErrorPracticaCamposFaltantes extends PracticaErrors {
  constructor(payload) {
    const fields = ['codigo', 'nombre', 'duracionTurnoEnMins','costo' ].filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

export {
  PracticaErrors,
  ErrorPracticaNoEncontrada,
  ErrorPracticaYaExiste,
  ErrorPracticaNoEncontradaCodigo,
  ErrorPracticaCamposFaltantes,
  ErrorPracticaInvalida
};
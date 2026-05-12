import AppError from './appErrors.js';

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

class ErrorDisponibilidadCamposFaltantes extends MedicoError {
  constructor() {
    super(400, 'Cada disponibilidad debe incluir diaSemana, horaDesde, horaHasta, sedeId y (especialidadId o practicaId).');
  }
}

class ErrorDisponibilidadServiciosAmbiguos extends MedicoError {
  constructor() {
    super(400, 'Una disponibilidad no puede indicar especialidadId y practicaId al mismo tiempo.');
  }
}

class ErrorDisponibilidadSedeInvalida extends MedicoError {
  constructor(sedeId) {
    super(422, `El médico no atiende en la sede con id ${sedeId}.`);
  }
}

class ErrorDisponibilidadServicioInvalido extends MedicoError {
  constructor(tipo, id) {
    super(422, `El médico no ofrece la ${tipo} con id ${id}.`);
  }
}

export {
  MedicoError,
  ErrorMedicoNoEncontrado,
  ErrorMedicoYaExiste,
  ErrorMedicoCamposFaltantes,
  ErrorDisponibilidadCamposFaltantes,
  ErrorDisponibilidadServiciosAmbiguos,
  ErrorDisponibilidadSedeInvalida,
  ErrorDisponibilidadServicioInvalido
};
